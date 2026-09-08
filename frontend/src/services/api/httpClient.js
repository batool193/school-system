// Centralized HTTP client for all backend requests. No endpoint paths are
// assumed here — each service supplies its own path once the Laravel routes
// are confirmed. This just standardizes how every request is sent and how
// common error responses are turned into predictable errors for the UI.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Thrown for any non-2xx response. `status` lets callers branch on it if
// needed; `errors` carries Laravel's 422 validation error map
// ({ field: [messages] }) so forms can surface field-level messages.
export class ApiError extends Error {
  constructor(message, { status, errors } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function safeJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function request(path, { method = 'GET', body, headers, ...options } = {}) {
  // TODO: Laravel Sanctum SPA auth requires fetching a CSRF cookie
  // (typically GET /sanctum/csrf-cookie) before the first mutating request,
  // with `credentials: 'include'` on every request so the session cookie is
  // sent. `credentials: 'include'` is already set below; add the CSRF-cookie
  // bootstrap call once the backend's Sanctum flow is confirmed.
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      // TODO: attach `Authorization: Bearer <token>` here instead, if the
      // backend uses Sanctum API tokens rather than the cookie-session flow.
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...options,
  });

  if (response.status === 401) {
    // TODO: wire this into AuthContext to clear the session and redirect to
    // /login once a shared "unauthenticated" signal is needed app-wide.
    throw new ApiError('Your session has expired. Please sign in again.', { status: 401 });
  }

  if (response.status === 403) {
    throw new ApiError('You do not have permission to perform this action.', { status: 403 });
  }

  if (response.status === 422) {
    const data = await safeJson(response);
    throw new ApiError(data?.message || 'The submitted data is invalid.', {
      status: 422,
      errors: data?.errors,
    });
  }

  if (response.status >= 500) {
    throw new ApiError('A server error occurred. Please try again later.', { status: response.status });
  }

  if (!response.ok) {
    const data = await safeJson(response);
    throw new ApiError(data?.message || 'Request failed.', { status: response.status });
  }

  if (response.status === 204) return null;
  return safeJson(response);
}

export const httpClient = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
};
