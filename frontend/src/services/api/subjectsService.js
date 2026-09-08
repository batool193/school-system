// Isolated Subjects API layer. No endpoint URLs are assumed — fill these in
// once the Laravel routes and response shapes are provided.
//
// Expected subject shape once connected:
// { id, name, grade, branch, weeklyHours, maxMark, passingMark, type }
// where type is 'required' | 'optional'.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Subjects backend is not connected yet.';

export const subjectsService = {
  // TODO: Connect to Laravel API — e.g. GET /api/subjects with search/type query params
  async getSubjects(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/subjects
  async createSubject(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/subjects/:id
  async updateSubject(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/subjects/:id
  async deleteSubject(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
