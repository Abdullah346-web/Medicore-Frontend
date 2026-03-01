import apiClient from './apiClient';

export const loginRequest = async (payload) => {
  const { data } = await apiClient.post('/auth/login', payload);
  return data;
};

export const changePasswordRequest = async (payload) => {
  const { data } = await apiClient.post('/auth/change-password', payload);
  return data;
};

export const getMeRequest = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data;
};
