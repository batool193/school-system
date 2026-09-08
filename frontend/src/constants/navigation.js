import { ROLES, ALL_ROLES } from './roles';

// Sidebar navigation config, grouped and filtered by the authenticated user's role.
export const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', path: '/dashboard', roles: ALL_ROLES }],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Users', path: '/users', roles: [ROLES.ADMIN] },
      { label: 'Teachers', path: '/teachers', roles: [ROLES.ADMIN] },
      { label: 'Students', path: '/students', roles: [ROLES.ADMIN] },
      { label: 'Classes', path: '/classes', roles: [ROLES.ADMIN] },
      { label: 'Enrollments', path: '/enrollments', roles: [ROLES.ADMIN] },
      { label: 'Subjects', path: '/subjects', roles: [ROLES.ADMIN] },
      { label: 'Schedules', path: '/schedules', roles: [ROLES.ADMIN] },
      { label: 'Exams', path: '/exams', roles: [ROLES.ADMIN] },
    ],
  },
  {
    title: 'Teaching',
    items: [
      { label: 'Grades', path: '/grades', roles: [ROLES.TEACHER] },
      { label: 'Attendance', path: '/attendance', roles: [ROLES.TEACHER] },
    ],
  },
];
