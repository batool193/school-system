// Isolated Exams API layer. No endpoint URLs are assumed — fill these in once
// the Laravel routes and response shapes are provided.
//
// Expected exam shape once connected:
// { id, classId, subjectId, examType, examDate, maxMark, semester }
// examType and semester are free-text/backend-configurable — no fixed list
// of exam types or semesters has been specified, so none is invented here.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Exams backend is not connected yet.';

export const examsService = {
  // TODO: Connect to Laravel API — e.g. GET /api/exams with classId/subjectId/semester query params
  async getExams(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. GET /api/exams/:id
  async getExam(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/exams
  async createExam(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/exams/:id
  async updateExam(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/exams/:id
  async deleteExam(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
