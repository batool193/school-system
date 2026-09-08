// Isolated Grades API layer. No endpoint URLs are assumed — fill these in
// once the Laravel routes and response shapes are provided.
//
// Expected grade shape once connected:
// { id, studentId, examId, teacherId, score, notes }
// teacherId is sourced from the authenticated teacher (see useAuth), never
// hardcoded or user-selectable — the backend should also independently
// scope grade access to the authenticated teacher.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Grades backend is not connected yet.';

export const gradesService = {
  // TODO: Connect to Laravel API — e.g. GET /api/grades with examId query param
  async getGrades(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/grades
  // Called once per student; used both for single "Add Grade" and for
  // saving a multi-student entry sheet (looped from the UI).
  async createGrade(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/grades/:id
  async updateGrade(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/grades/:id
  async deleteGrade(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
