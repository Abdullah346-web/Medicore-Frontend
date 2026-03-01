export const dashboardPathByRole = {
  admin: '/admin/dashboard',
  doctor: '/doctor/dashboard',
  receptionist: '/receptionist/dashboard',
  patient: '/patient/dashboard',
};

export const getDashboardPath = (role) => dashboardPathByRole[role] || '/login';
