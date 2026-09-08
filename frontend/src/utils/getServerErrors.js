// Extracts field-level validation messages from a backend error (Laravel's
// 422 shape via httpClient's ApiError: { field: [message, ...] }) into a
// flat { field: message } map that form components can render directly.
// Returns {} for any error that doesn't carry field-level details.
export function getServerErrors(err) {
  if (!err?.errors) return {};
  return Object.fromEntries(
    Object.entries(err.errors).map(([field, messages]) => [
      field,
      Array.isArray(messages) ? messages[0] : messages,
    ])
  );
}
