import api from './api';

export const fetchProjects = async () => {
  try {
    const response = await api.get('/projects');
    if (response.data && response.data.success) {
      return { success: true, projects: response.data.projects };
    }
    return { success: false, message: response.data.message || 'Failed to fetch projects.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while loading projects.';
    return { success: false, message };
  }
};

export const createProject = async (formData) => {
  try {
    const response = await api.post('/projects', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    if (response.data && response.data.success) {
      return { success: true, project: response.data.project };
    }
    return { success: false, message: response.data.message || 'Failed to log project.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while saving project portfolio.';
    return { success: false, message };
  }
};

export const updateProject = async (id, formData) => {
  try {
    const response = await api.put(`/projects/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    if (response.data && response.data.success) {
      return { success: true, project: response.data.project };
    }
    return { success: false, message: response.data.message || 'Failed to update project.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while updating project details.';
    return { success: false, message };
  }
};

export const deleteProject = async (id) => {
  try {
    const response = await api.delete(`/projects/${id}`);
    if (response.data && response.data.success) {
      return { success: true, message: response.data.message };
    }
    return { success: false, message: response.data.message || 'Failed to delete project.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while deleting project version.';
    return { success: false, message };
  }
};
