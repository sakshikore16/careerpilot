import api from './api';

/**
 * Triggers the AI ATS profile/resume analysis.
 * @returns {Promise<Object>} The analysis or error message.
 */
export const analyzeResume = async () => {
  try {
    const response = await api.post('/ai/analyze-resume');
    if (response.data && response.data.success) {
      return { 
        success: true, 
        analysis: response.data.analysis,
        resumeUsed: response.data.resumeUsed
      };
    }
    return { success: false, message: response.data.message || 'Failed to analyze resume profile.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred during resume analysis.';
    return { success: false, message };
  }
};

/**
 * Generates mock interview questions and starts a session shell.
 * @param {string} company Target company name
 * @param {string} role Target role name
 * @param {string} difficulty 'Easy' | 'Medium' | 'Hard'
 * @returns {Promise<Object>} The session ID and generated questions.
 */
export const generateInterview = async (company, role, difficulty) => {
  try {
    const response = await api.post('/ai/mock-interview/generate', { company, role, difficulty });
    if (response.data && response.data.success) {
      return { 
        success: true, 
        interviewId: response.data.interviewId, 
        questions: response.data.questions 
      };
    }
    return { success: false, message: response.data.message || 'Failed to generate interview.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred generating mock interview.';
    return { success: false, message };
  }
};

/**
 * Submits mock interview responses for AI evaluation.
 * @param {string} interviewId The interview session ID
 * @param {Array} answers The user's answers [{ questionText, questionType, userAnswer }]
 * @returns {Promise<Object>} The detailed evaluation output.
 */
export const submitInterview = async (interviewId, answers) => {
  try {
    const response = await api.post('/ai/mock-interview/submit', { interviewId, answers });
    if (response.data && response.data.success) {
      return { success: true, evaluation: response.data.evaluation };
    }
    return { success: false, message: response.data.message || 'Failed to submit interview answers.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while submitting interview evaluation.';
    return { success: false, message };
  }
};

/**
 * Retrieves the user's completed mock interview session logs.
 * @returns {Promise<Object>} The interview history.
 */
export const getInterviewHistory = async () => {
  try {
    const response = await api.get('/ai/mock-interview/history');
    if (response.data && response.data.success) {
      return { success: true, history: response.data.history };
    }
    return { success: false, message: response.data.message || 'Failed to load interview history.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred loading interview history.';
    return { success: false, message };
  }
};

/**
 * Generates a career milestones learning roadmap for a target role.
 * @param {string} targetRole The target career role (e.g. "Full Stack Engineer")
 * @returns {Promise<Object>} The roadmap details.
 */
export const generateRoadmap = async (targetRole) => {
  try {
    const response = await api.post('/ai/roadmap/generate', { targetRole });
    if (response.data && response.data.success) {
      return { success: true, roadmap: response.data.roadmap };
    }
    return { success: false, message: response.data.message || 'Failed to generate career roadmap.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while generating career roadmap.';
    return { success: false, message };
  }
};

/**
 * Retrieves the latest generated career roadmap for the user.
 * @returns {Promise<Object>} The latest roadmap details.
 */
export const getLatestRoadmap = async () => {
  try {
    const response = await api.get('/ai/roadmap/latest');
    if (response.data && response.data.success) {
      return { success: true, roadmap: response.data.roadmap };
    }
    return { success: false, message: response.data.message || 'Failed to load latest roadmap.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred loading latest roadmap.';
    return { success: false, message };
  }
};
