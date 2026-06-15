import api from './api';

export const fetchApplications = async (params = {}) => {
  try {
    const response = await api.get('/applications', { params });
    if (response.data && response.data.success) {
      return { success: true, applications: response.data.applications };
    }
    return { success: false, message: response.data.message || 'Failed to load applications.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while loading placement tracker.';
    return { success: false, message };
  }
};

export const createApplication = async (appData) => {
  try {
    const response = await api.post('/applications', appData);
    if (response.data && response.data.success) {
      return { success: true, application: response.data.application };
    }
    return { success: false, message: response.data.message || 'Failed to create application log.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while saving application log.';
    return { success: false, message };
  }
};

export const updateApplication = async (id, appData) => {
  try {
    const response = await api.put(`/applications/${id}`, appData);
    if (response.data && response.data.success) {
      return { success: true, application: response.data.application };
    }
    return { success: false, message: response.data.message || 'Failed to update application log.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while updating application log.';
    return { success: false, message };
  }
};

export const deleteApplication = async (id) => {
  try {
    const response = await api.delete(`/applications/${id}`);
    if (response.data && response.data.success) {
      return { success: true, message: response.data.message };
    }
    return { success: false, message: response.data.message || 'Failed to delete application.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while deleting application log.';
    return { success: false, message };
  }
};
