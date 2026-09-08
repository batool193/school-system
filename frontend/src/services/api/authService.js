// Isolated auth API layer. No endpoint URLs are assumed — fill these in once
// the Laravel Sanctum routes and response shapes are provided.
//
// Expected user shape once connected: { id, name, email, role }
// where role is one of ROLES.ADMIN / ROLES.TEACHER.
//
// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below — it already standardizes
// credentials, headers, and 401/403/422/500 error handling.

const BACKEND_NOT_CONNECTED = 'Authentication backend is not connected yet.';

export const authService = {
  // TODO: Connect to Laravel API (Sanctum). Likely involves a CSRF cookie
  // request followed by a POST to the login route, or a token-based POST
  // depending on the backend's chosen Sanctum flow (SPA vs API token).
  async login(_credentials) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — invalidate the session/token server-side.
  async logout() {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — fetch the authenticated user to restore
  // session on app load. Returning null means "no active session" rather
  // than an error, since there is no backend to check against yet.
  async getCurrentUser() {
    return null;
  },
};
