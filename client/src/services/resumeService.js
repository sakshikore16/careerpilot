import api from './api';

export const fetchResumes = async () => {
  try {
    const response = await api.get('/resumes');
    if (response.data && response.data.success) {
      return { success: true, resumes: response.data.resumes };
    }
    return { success: false, message: response.data.message || 'Failed to fetch resumes list.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while loading resumes list.';
    return { success: false, message };
  }
};

export const uploadResume = async (formData) => {
  try {
    const response = await api.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    if (response.data && response.data.success) {
      return { success: true, resume: response.data.resume };
    }
    return { success: false, message: response.data.message || 'Failed to upload PDF file.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while saving file on server.';
    return { success: false, message };
  }
};

export const deleteResume = async (id) => {
  try {
    const response = await api.delete(`/resumes/${id}`);
    if (response.data && response.data.success) {
      return { success: true, message: response.data.message };
    }
    return { success: false, message: response.data.message || 'Failed to delete resume.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while deleting resume version.';
    return { success: false, message };
  }
};

export const setPrimaryResume = async (id) => {
  try {
    const response = await api.put(`/resumes/${id}/primary`);
    if (response.data && response.data.success) {
      return { success: true, message: response.data.message };
    }
    return { success: false, message: response.data.message || 'Failed to update primary settings.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while updating primary configuration.';
    return { success: false, message };
  }
};
