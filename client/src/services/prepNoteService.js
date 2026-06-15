import api from './api';

export const fetchPrepNotes = async (params = {}) => {
  try {
    const response = await api.get('/prepnotes', { params });
    if (response.data && response.data.success) {
      return { success: true, prepNotes: response.data.prepNotes };
    }
    return { success: false, message: response.data.message || 'Failed to fetch interview notes.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while loading interview notes.';
    return { success: false, message };
  }
};

export const createPrepNote = async (noteData) => {
  try {
    const response = await api.post('/prepnotes', noteData);
    if (response.data && response.data.success) {
      return { success: true, prepNote: response.data.prepNote };
    }
    return { success: false, message: response.data.message || 'Failed to log interview prep note.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while saving prep note.';
    return { success: false, message };
  }
};

export const updatePrepNote = async (id, noteData) => {
  try {
    const response = await api.put(`/prepnotes/${id}`, noteData);
    if (response.data && response.data.success) {
      return { success: true, prepNote: response.data.prepNote };
    }
    return { success: false, message: response.data.message || 'Failed to update interview note.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while updating prep note details.';
    return { success: false, message };
  }
};

export const deletePrepNote = async (id) => {
  try {
    const response = await api.delete(`/prepnotes/${id}`);
    if (response.data && response.data.success) {
      return { success: true, message: response.data.message };
    }
    return { success: false, message: response.data.message || 'Failed to delete interview note.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while deleting interview prep note.';
    return { success: false, message };
  }
};
