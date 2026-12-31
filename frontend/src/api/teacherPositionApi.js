import axiosClient from './axiosClient';

export const teacherPositionApi = {
  getAll: () => axiosClient.get('/teacher-positions'),
  create: (payload) => axiosClient.post('/teacher-positions', payload),
  update: (id, payload) => axiosClient.put(`/teacher-positions/${id}`, payload),
};