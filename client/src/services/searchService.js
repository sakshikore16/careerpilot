import api from './api';

/**
 * Searches across all database modules for matching terms.
 * @param {string} query Search query string
 * @returns {Promise<Object>} The unified search matches array.
 */
export const searchAll = async (query) => {
  try {
    const response = await api.get('/search', { params: { q: query } });
    if (response.data && response.data.success) {
      return { success: true, results: response.data.results };
    }
    return { success: false, message: response.data.message || 'Search request failed.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred during global search.';
    return { success: false, message };
  }
};
