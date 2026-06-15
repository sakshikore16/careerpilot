import React, { useState, useEffect } from 'react';
import { 
  FiCheckSquare, FiPlus, FiSearch, FiSliders, FiClock, 
  FiTrash2, FiEdit3, FiAlertCircle 
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import TaskModal from './TaskModal';
import { fetchTasks, updateTask, deleteTask } from '../../services/taskService';

const TasksView = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search, Filter and Sort States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [selectedSort, setSelectedSort] = useState('deadline:asc');

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null); // If set, opens in Edit Mode

  const categories = ['DSA', 'Academics', 'Job Hunt', 'Personal'];
  const priorities = ['Low', 'Medium', 'High'];

  // Load tasks on mount or parameters change
  useEffect(() => {
    loadTasks();
  }, [selectedCategory, selectedPriority, selectedSort]);

  // Debounced search trigger
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadTasks();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const loadTasks = async () => {
    setLoading(true);
    setError('');

    const params = {
      sortBy: selectedSort
    };

    if (searchQuery.trim()) params.q = searchQuery;
    if (selectedCategory) params.category = selectedCategory;
    if (selectedPriority) params.priority = selectedPriority;

    const result = await fetchTasks(params);
    setLoading(false);

    if (result.success) {
      setTasks(result.tasks);
    } else {
      setError(result.message);
    }
  };

  // Inline toggle for status
  const handleStatusChange = async (task, newStatus) => {
    const result = await updateTask(task._id, { status: newStatus });
    if (result.success) {
      setTasks(tasks.map(t => t._id === task._id ? result.task : t));
    }
  };

  const handleEditClick = (task) => {
    setSelectedTask(task);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedTask(null);
    setModalOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      const result = await deleteTask(id);
      if (result.success) {
        setTasks(tasks.filter(t => t._id !== id));
      }
    }
  };

  const handleModalSave = (savedTask, isEditMode) => {
    if (isEditMode) {
      setTasks(tasks.map(t => t._id === savedTask._id ? savedTask : t));
    } else {
      setTasks([savedTask, ...tasks]);
    }
  };

  // Helpers
  const formatDeadline = (dateStr) => {
    const date = new Date(dateStr);
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const formatted = date.toLocaleDateString('en-US', options);

    // Check if task is overdue
    const isOverdue = new Date(dateStr).setHours(23, 59, 59, 999) < new Date().setHours(0,0,0,0);
    return { formatted, isOverdue };
  };

  // Metrics calculations
  const totalCount = tasks.length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;
  const inProgressCount = tasks.filter(t => t.status === 'In Progress').length;
  const todoCount = tasks.filter(t => t.status === 'Todo').length;

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white">
      
      {/* Header & Quick stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FiCheckSquare className="text-brand-500" /> Task Manager
          </h1>
          <p className="text-xs text-dark-500 font-light mt-0.5">Manage and track your placement preparation workflow.</p>
        </div>

        <Button size="sm" onClick={handleAddClick} icon={FiPlus}>
          Create Task
        </Button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Total Tasks</span>
            <span className="text-xl font-bold text-white mt-1">{totalCount}</span>
          </div>
          <FiCheckSquare className="text-xl text-dark-500" />
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">To Do</span>
            <span className="text-xl font-bold text-white mt-1">{todoCount}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-dark-600 border border-dark-500" />
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">In Progress</span>
            <span className="text-xl font-bold text-brand-400 mt-1">{inProgressCount}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse" />
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Completed</span>
            <span className="text-xl font-bold text-emerald-400 mt-1">{completedCount}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
        </Card>
      </div>

      {/* Toolbar / Filters */}
      <Card hoverable={false} className="p-4 flex flex-col md:flex-row gap-4 justify-between items-center border border-white/[0.03] bg-dark-900/60 backdrop-blur-md">
        
        {/* Search Field */}
        <div className="relative w-full md:max-w-xs">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500 text-sm" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-brand-500 transition-all duration-200"
          />
        </div>

        {/* Filters and sorting options */}
        <div className="w-full flex flex-col sm:flex-row gap-3 items-center justify-end">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-auto bg-dark-950 border border-white/[0.08] text-dark-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brand-500"
          >
            <option value="">All Categories</option>
            {categories.map((cat, idx) => (
              <option key={idx} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Priority dropdown */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="w-full sm:w-auto bg-dark-950 border border-white/[0.08] text-dark-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brand-500"
          >
            <option value="">All Priorities</option>
            {priorities.map((prio, idx) => (
              <option key={idx} value={prio}>{prio}</option>
            ))}
          </select>

          {/* Sort selection */}
          <select
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            className="w-full sm:w-auto bg-dark-950 border border-white/[0.08] text-dark-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brand-500"
          >
            <option value="deadline:asc">Deadline (Ascending)</option>
            <option value="deadline:desc">Deadline (Descending)</option>
            <option value="priority:desc">Priority (High to Low)</option>
            <option value="priority:asc">Priority (Low to High)</option>
          </select>
        </div>
      </Card>

      {/* Main Grid Content */}
      {loading ? (
        <div className="py-20 flex justify-center"><Loader /></div>
      ) : error ? (
        <div className="py-12 text-center text-red-400 flex flex-col items-center gap-2">
          <FiAlertCircle className="text-3xl" />
          <span>{error}</span>
        </div>
      ) : tasks.length === 0 ? (
        <Card hoverable={false} className="py-20 border border-dashed border-white/[0.08] bg-transparent flex flex-col items-center gap-3">
          <FiCheckSquare className="text-4xl text-dark-600" />
          <div className="flex flex-col items-center gap-1">
            <span className="text-sm font-semibold text-white">No tasks matched your criteria</span>
            <span className="text-xs text-dark-500 font-light">Create a task to kickstart your preparation.</span>
          </div>
          <Button size="sm" variant="secondary" className="mt-2" onClick={handleAddClick}>
            Add First Task
          </Button>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {tasks.map((task) => {
            const { formatted, isOverdue } = formatDeadline(task.deadline);
            return (
              <Card key={task._id} hoverable={true} className="flex flex-col justify-between border border-white/[0.03] gap-5 bg-dark-900/40">
                {/* Upper block */}
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-start gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-brand-500/10 text-brand-400 text-[10px] font-bold uppercase tracking-wider">
                      {task.category}
                    </span>

                    {/* Priority Tag */}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      task.priority === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/15' :
                      task.priority === 'Medium' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/15' :
                      'bg-dark-700 text-dark-400 border border-dark-600'
                    }`}>
                      {task.priority}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-white line-clamp-1 mt-1">{task.title}</h3>
                  <p className="text-xs text-dark-400 font-light line-clamp-3 leading-relaxed">
                    {task.description || 'No description provided.'}
                  </p>
                </div>

                {/* Lower block: tags & actions */}
                <div className="flex flex-col gap-4 border-t border-white/[0.04] pt-4 mt-2">
                  {/* Tag List */}
                  {task.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {task.tags.map((t, idx) => (
                        <span key={idx} className="text-[10px] text-dark-500 bg-white/[0.02] px-2 py-0.5 rounded-full">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between items-center gap-4">
                    {/* Deadline date */}
                    <span className={`text-[11px] font-medium flex items-center gap-1.5 ${
                      isOverdue && task.status !== 'Completed' ? 'text-red-400' : 'text-dark-500'
                    }`}>
                      <FiClock /> {formatted} {isOverdue && task.status !== 'Completed' && '(Overdue)'}
                    </span>

                    {/* Actions panel */}
                    <div className="flex items-center gap-3">
                      {/* Status select wrapper */}
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task, e.target.value)}
                        className={`bg-dark-950 border border-white/[0.08] text-[11px] font-bold rounded px-2 py-1 focus:outline-none cursor-pointer ${
                          task.status === 'Completed' ? 'text-emerald-400' :
                          task.status === 'In Progress' ? 'text-brand-400' :
                          'text-dark-400'
                        }`}
                      >
                        <option value="Todo">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>

                      {/* Edit Button */}
                      <button
                        onClick={() => handleEditClick(task)}
                        className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded transition-colors"
                        title="Edit Task"
                      >
                        <FiEdit3 className="text-sm" />
                      </button>

                      {/* Delete button */}
                      <button
                        onClick={() => handleDeleteClick(task._id)}
                        className="p-1 hover:bg-red-500/10 text-dark-400 hover:text-red-400 rounded transition-colors"
                        title="Delete Task"
                      >
                        <FiTrash2 className="text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </motion.div>
      )}

      {/* Task Creation Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={selectedTask}
        onSaveSuccess={handleModalSave}
      />
    </div>
  );
};

export default TasksView;
