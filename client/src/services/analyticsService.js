import api from './api';

/**
 * Fetches aggregated live stats for the dashboard overview.
 * @returns {Promise<Object>} The dashboard metrics payload or error message.
 */
export const fetchDashboardStats = async () => {
  try {
    const response = await api.get('/analytics/dashboard');
    if (response.data && response.data.success) {
      return { success: true, stats: response.data.stats };
    }
    return { success: false, message: response.data.message || 'Failed to fetch dashboard metrics.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while loading dashboard analytics.';
    return { success: false, message };
  }
};
