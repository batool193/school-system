// Isolated Teachers API layer. No endpoint URLs are assumed — fill these in
// once the Laravel routes and response shapes are provided.
//
// Expected teacher shape once connected:
// { id, userId, fullName, nationalId, specialization, hireDate }
// linked to a User via userId (one User <-> one Teacher).
// Backend owns national-ID uniqueness and the one-user-per-teacher rule —
// the frontend does not duplicate those checks locally.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Teachers backend is not connected yet.';

export const teachersService = {
  // TODO: Connect to Laravel API — e.g. GET /api/teachers with nationalId/specialization query params
  async getTeachers(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/teachers
  async createTeacher(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/teachers/:id
  async updateTeacher(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/teachers/:id
  async deleteTeacher(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
