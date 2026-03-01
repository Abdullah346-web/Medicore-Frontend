import apiClient, { getErrorMessage } from './apiClient';

export const fetchAdminAnalytics = async () => {
  const { data } = await apiClient.get('/analytics/admin');
  return data;
};

export const fetchDoctorAnalytics = async () => {
  const { data } = await apiClient.get('/analytics/doctor');
  return data;
};

export const fetchStaff = async (role) => {
  const { data } = await apiClient.get('/auth/staff', {
    params: role ? { role } : undefined,
  });
  return data;
};

export const updateStaff = async (id, payload) => {
  const { data } = await apiClient.put(`/auth/staff/${id}`, payload);
  return data;
};

export const deleteStaff = async (id) => {
  const { data } = await apiClient.delete(`/auth/staff/${id}`);
  return data;
};

export const updatePlan = async (plan) => {
  const { data } = await apiClient.patch('/subscription/plan', { plan });
  return data;
};

export const fetchDoctorSchedule = async (date) => {
  const { data } = await apiClient.get('/appointments/doctor/schedule', {
    params: date ? { date } : undefined,
  });
  return data;
};

export const fetchAppointments = async () => {
  const { data } = await apiClient.get('/appointments');
  return data;
};

export const createAppointment = async (payload) => {
  const { data } = await apiClient.post('/appointments', payload);
  return data;
};

export const deleteAppointment = async (id) => {
  const { data } = await apiClient.delete(`/appointments/${id}`);
  return data;
};

export const fetchPatients = async () => {
  const { data } = await apiClient.get('/patients');
  return data;
};

export const createPatient = async (payload) => {
  const { data } = await apiClient.post('/patients/onboard', payload);
  return data;
};

export const updatePatient = async (id, payload) => {
  const { data } = await apiClient.put(`/patients/${id}`, payload);
  return data;
};

export const deletePatient = async (id) => {
  const { data } = await apiClient.delete(`/patients/${id}`);
  return data;
};

export const fetchPatientTimeline = async (id) => {
  const { data } = await apiClient.get(`/patients/${id}/timeline`);
  return data;
};

export const runSymptomCheck = async (payload) => {
  const { data } = await apiClient.post('/diagnosis/symptom-check', payload);
  return data;
};

export const createPrescription = async (payload) => {
  const { data } = await apiClient.post('/prescriptions', payload);
  return data;
};

export const explainPrescription = async (payload) => {
  const { data } = await apiClient.post('/diagnosis/prescription-explain', payload);
  return data;
};

export const fetchMyProfile = async () => {
  const { data } = await apiClient.get('/patients/me/profile');
  return data;
};

export const fetchMyAppointments = async () => {
  const { data } = await apiClient.get('/patients/me/appointments');
  return data;
};

export const fetchMyPrescriptions = async () => {
  const { data } = await apiClient.get('/patients/me/prescriptions');
  return data;
};

export { getErrorMessage };
