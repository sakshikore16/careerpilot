import api from './api';

export const fetchDsaProblems = async (params = {}) => {
  try {
    const response = await api.get('/dsa', { params });
    if (response.data && response.data.success) {
      return { success: true, problems: response.data.problems };
    }
    return { success: false, message: response.data.message || 'Failed to fetch DSA logs.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while loading DSA problems list.';
    return { success: false, message };
  }
};

export const fetchDsaStats = async () => {
  try {
    const response = await api.get('/dsa/stats');
    if (response.data && response.data.success) {
      return { success: true, stats: response.data.stats };
    }
    return { success: false, message: response.data.message || 'Failed to load DSA statistics.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while loading statistics.';
    return { success: false, message };
  }
};

export const createDsaProblem = async (problemData) => {
  try {
    const response = await api.post('/dsa', problemData);
    if (response.data && response.data.success) {
      return { success: true, problem: response.data.problem };
    }
    return { success: false, message: response.data.message || 'Failed to create problem log.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while saving problem log.';
    return { success: false, message };
  }
};

export const updateDsaProblem = async (id, problemData) => {
  try {
    const response = await api.put(`/dsa/${id}`, problemData);
    if (response.data && response.data.success) {
      return { success: true, problem: response.data.problem };
    }
    return { success: false, message: response.data.message || 'Failed to update problem log.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while updating problem log.';
    return { success: false, message };
  }
};

export const deleteDsaProblem = async (id) => {
  try {
    const response = await api.delete(`/dsa/${id}`);
    if (response.data && response.data.success) {
      return { success: true, message: response.data.message };
    }
    return { success: false, message: response.data.message || 'Failed to delete problem log.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while deleting problem log.';
    return { success: false, message };
  }
};
