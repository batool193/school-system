// Isolated Classes API layer. No endpoint URLs are assumed — fill these in
// once the Laravel routes and response shapes are provided.
//
// Expected class shape once connected:
// { id, gradeLevel, section, branch, academicYear, capacity, teacherId }
// Backend owns uniqueness of the (gradeLevel, section, branch, academicYear)
// combination — the frontend does not duplicate that check locally.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Classes backend is not connected yet.';

export const classesService = {
  // TODO: Connect to Laravel API — e.g. GET /api/classes
  async getClasses(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/classes
  async createClass(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/classes/:id
  async updateClass(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/classes/:id
  async deleteClass(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
