// Isolated Users API layer. No endpoint URLs are assumed — fill these in once
// the Laravel routes and response shapes are provided.
//
// Expected user shape once connected: { id, name, email, role, status, createdAt }
// where role is ROLES.ADMIN / ROLES.TEACHER and status is 'active' / 'inactive'.
// Backend also owns email-uniqueness validation — the frontend does not
// duplicate that rule locally.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Users backend is not connected yet.';

export const usersService = {
  // TODO: Connect to Laravel API — e.g. GET /api/users with search/status query params
  async getUsers(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/users
  async createUser(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/users/:id
  async updateUser(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/users/:id
  async deleteUser(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PATCH /api/users/:id/status
  async setUserStatus(_id, _status) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
