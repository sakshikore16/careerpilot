import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiPlus, FiAlertCircle } from 'react-icons/fi';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import { createTask, updateTask } from '../../services/taskService';

const TaskModal = ({ isOpen, onClose, task, onSaveSuccess }) => {
  const isEditMode = !!task;
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm();

  // Populate data when task opens in Edit Mode
  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      if (task) {
        setValue('title', task.title);
        setValue('description', task.description || '');
        setValue('priority', task.priority);
        setValue('category', task.category);
        
        // Format date to YYYY-MM-DD for input field
        const formattedDate = task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '';
        setValue('deadline', formattedDate);
        setTags(task.tags || []);
      } else {
        reset({
          title: '',
          description: '',
          priority: 'Medium',
          category: 'Personal',
          deadline: ''
        });
        setTags([]);
      }
    }
  }, [isOpen, task, setValue, reset]);

  const addTag = (e) => {
    e.preventDefault();
    const cleanTag = tagInput.trim();
    if (cleanTag && !tags.includes(cleanTag)) {
      setTags([...tags, cleanTag]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const onSubmit = async (data) => {
    setErrorMsg('');
    setIsSubmitting(true);

    const payload = {
      ...data,
      tags
    };

    let result;
    if (isEditMode) {
      result = await updateTask(task._id, payload);
    } else {
      result = await createTask(payload);
    }

    setIsSubmitting(false);

    if (result.success) {
      onSaveSuccess(result.task, isEditMode);
      onClose();
    } else {
      setErrorMsg(result.message);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Panel */}
        <motion.div
          initial={{ y: 20, scale: 0.95, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          exit={{ y: 20, scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-[500px] bg-dark-900 border border-white/[0.06] rounded-xl shadow-premium relative z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04] shrink-0">
            <h3 className="text-base font-semibold text-white">
              {isEditMode ? 'Modify Prep Task' : 'Add Prep Task'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded-lg transition-colors"
            >
              <FiX className="text-lg" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
            
            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-lg flex items-center gap-2">
                <FiAlertCircle className="text-base shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <InputField
              label="Task Title"
              placeholder="e.g. Solve Knapsack problems"
              error={errors.title}
              {...register('title', { required: 'Task title is required' })}
            />

            <InputField
              label="Description"
              type="textarea"
              placeholder="Add details, platforms or resources..."
              error={errors.description}
              {...register('description')}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                  Category
                </label>
                <select
                  className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                  {...register('category')}
                >
                  <option value="DSA">DSA</option>
                  <option value="Academics">Academics</option>
                  <option value="Job Hunt">Job Hunt</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>

              {/* Priority Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                  Priority
                </label>
                <select
                  className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                  {...register('priority')}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <InputField
              label="Deadline Date"
              type="date"
              error={errors.deadline}
              {...register('deadline', { required: 'Deadline date is required' })}
            />

            {/* Tag Inputs */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                Tags
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Graph"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  className="flex-1 bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                />
                <Button size="sm" variant="secondary" onClick={addTag} icon={FiPlus}>
                  Add
                </Button>
              </div>

              {/* Added tags */}
              <div className="flex flex-wrap gap-1.5 mt-1">
                {tags.map((t, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-dark-800 border border-white/[0.05] rounded-full text-xs text-dark-300"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      className="hover:text-red-400 focus:outline-none"
                    >
                      <FiX className="text-[10px]" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/[0.04] shrink-0">
              <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {isEditMode ? 'Save Changes' : 'Create Task'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default TaskModal;
