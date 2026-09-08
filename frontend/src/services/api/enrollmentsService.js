// Isolated Student Class Enrollment API layer. No endpoint URLs are assumed —
// fill these in once the Laravel routes and response shapes are provided.
//
// Expected enrollment shape once connected:
// { id, studentId, classId, academicYear, status }
// Designed so a single student can have multiple enrollment records across
// different academic years/classes over time.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Enrollments backend is not connected yet.';

export const enrollmentsService = {
  // TODO: Connect to Laravel API — e.g. GET /api/enrollments
  async getEnrollments(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/enrollments
  async createEnrollment(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/enrollments/:id
  async updateEnrollment(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/enrollments/:id
  async deleteEnrollment(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
