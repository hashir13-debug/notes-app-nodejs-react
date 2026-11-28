import axiosClient from '../api/axiosClient';

export const noteService = {
  async listNotes(filters = {}) {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.category) params.category = filters.category;
    if (filters.pinned) params.pinned = 'true';
    const { data } = await axiosClient.get('/notes', { params });
    return data;
  },
  async getNote(id) {
    const { data } = await axiosClient.get(`/notes/${id}`);
    return data;
  },
  async createNote(payload) {
    const { data } = await axiosClient.post('/notes', payload);
    return data;
  },
  async updateNote(id, payload) {
    const { data } = await axiosClient.put(`/notes/${id}`, payload);
    return data;
  },
  async deleteNote(id) {
    await axiosClient.delete(`/notes/${id}`);
  },
  async exportNotes() {
    const { data } = await axiosClient.get('/notes/export');
    return data;
  },
  async importNotes(notes) {
    const { data } = await axiosClient.post('/notes/import', notes);
    return data;
  },
};
