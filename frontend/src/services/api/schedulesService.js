// Isolated Schedules API layer. No endpoint URLs are assumed — fill these in
// once the Laravel routes and response shapes are provided.
//
// Expected schedule entry shape once connected:
// { id, classId, subjectId, teacherId, day, period }

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Schedules backend is not connected yet.';

export const schedulesService = {
  // TODO: Connect to Laravel API — e.g. GET /api/schedules with classId/teacherId/day query params
  async getSchedules(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/schedules
  async createSchedule(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/schedules/:id
  async updateSchedule(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/schedules/:id
  async deleteSchedule(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
