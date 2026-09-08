// Isolated Attendance API layer. No endpoint URLs are assumed — fill these in
// once the Laravel routes and response shapes are provided.
//
// Expected attendance record shape once connected:
// { id, studentId, classId, teacherId, date, status, notes }
// status is 'present' | 'absent'. teacherId is sourced from the
// authenticated teacher (see useAuth), never hardcoded or user-selectable —
// the backend should also independently scope attendance access to the
// authenticated teacher.

// Once endpoint paths are confirmed, these functions should call httpClient
// (see ./httpClient.js) instead of throwing below.
const BACKEND_NOT_CONNECTED = 'Attendance backend is not connected yet.';

export const attendanceService = {
  // TODO: Connect to Laravel API — e.g. GET /api/attendance with classId/date query params
  async getAttendance(_params) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. POST /api/attendance
  // Called once per student; used both for single record entry and for
  // saving a whole class's attendance sheet (looped from the UI).
  async createAttendance(_data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. PUT /api/attendance/:id
  async updateAttendance(_id, _data) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },

  // TODO: Connect to Laravel API — e.g. DELETE /api/attendance/:id
  async deleteAttendance(_id) {
    throw new Error(BACKEND_NOT_CONNECTED);
  },
};
