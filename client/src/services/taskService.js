import api from './api';

export const fetchTasks = async (params = {}) => {
  try {
    const response = await api.get('/tasks', { params });
    if (response.data && response.data.success) {
      return { success: true, tasks: response.data.tasks };
    }
    return { success: false, message: response.data.message || 'Failed to fetch tasks.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while loading tasks.';
    return { success: false, message };
  }
};

export const createTask = async (taskData) => {
  try {
    const response = await api.post('/tasks', taskData);
    if (response.data && response.data.success) {
      return { success: true, task: response.data.task };
    }
    return { success: false, message: response.data.message || 'Failed to create task.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while saving task.';
    return { success: false, message };
  }
};

export const updateTask = async (id, taskData) => {
  try {
    const response = await api.put(`/tasks/${id}`, taskData);
    if (response.data && response.data.success) {
      return { success: true, task: response.data.task };
    }
    return { success: false, message: response.data.message || 'Failed to update task.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while updating task.';
    return { success: false, message };
  }
};

export const deleteTask = async (id) => {
  try {
    const response = await api.delete(`/tasks/${id}`);
    if (response.data && response.data.success) {
      return { success: true, message: response.data.message };
    }
    return { success: false, message: response.data.message || 'Failed to delete task.' };
  } catch (error) {
    const message = error.response?.data?.message || 'Error occurred while deleting task.';
    return { success: false, message };
  }
};
