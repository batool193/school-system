// Isolated Students API layer. No endpoint URLs are assumed — fill these in
// once the Laravel routes and response shapes are provided.
//
// Expected student shape once connected:
// {
//   id, fullName, nationalId, dateOfBirth, gender,
//   guardianName, guardianRelationship, guardianPhone, guardianEmail, address,
//   status
// }
// Backend owns national-ID uniqueness — the frontend does not duplicate that
// check locally.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Students backend is not connected yet.';

export const studentsService = {
  // TODO: Connect to Laravel API — e.g. GET /api/students with a search query param
  async getStudents(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. GET /api/students/:id
  async getStudent(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/students
  async createStudent(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/students/:id
  async updateStudent(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/students/:id
  async deleteStudent(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PATCH /api/students/:id/status
  async setStudentStatus(_id, _status) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
