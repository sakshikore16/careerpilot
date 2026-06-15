import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiAlertCircle } from 'react-icons/fi';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import { createDsaProblem, updateDsaProblem } from '../../services/dsaService';

const DsaProblemModal = ({ isOpen, onClose, problem, onSaveSuccess }) => {
  const isEditMode = !!problem;
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      if (problem) {
        setValue('problemName', problem.problemName);
        setValue('platform', problem.platform);
        setValue('difficulty', problem.difficulty);
        setValue('topic', problem.topic);
        setValue('notes', problem.notes || '');

        const formattedSolvedDate = problem.solvedDate ? new Date(problem.solvedDate).toISOString().split('T')[0] : '';
        setValue('solvedDate', formattedSolvedDate);

        const formattedRevDate = problem.revisionDate ? new Date(problem.revisionDate).toISOString().split('T')[0] : '';
        setValue('revisionDate', formattedRevDate);
      } else {
        reset({
          problemName: '',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: '',
          notes: '',
          solvedDate: new Date().toISOString().split('T')[0],
          revisionDate: ''
        });
      }
    }
  }, [isOpen, problem, setValue, reset]);

  const onSubmit = async (data) => {
    setErrorMsg('');
    setIsSubmitting(true);

    const payload = {
      ...data,
      solvedDate: data.solvedDate ? new Date(data.solvedDate) : new Date(),
      revisionDate: data.revisionDate ? new Date(data.revisionDate) : null
    };

    let result;
    if (isEditMode) {
      result = await updateDsaProblem(problem._id, payload);
    } else {
      result = await createDsaProblem(payload);
    }

    setIsSubmitting(false);

    if (result.success) {
      onSaveSuccess(result.problem, isEditMode);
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
              {isEditMode ? 'Modify DSA Log' : 'Log Solved DSA Problem'}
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
              label="Problem Name"
              placeholder="e.g. 3Sum / LRU Cache"
              error={errors.problemName}
              {...register('problemName', { required: 'Problem name is required' })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Platform Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                  Coding Platform
                </label>
                <select
                  className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                  {...register('platform')}
                >
                  <option value="LeetCode">LeetCode</option>
                  <option value="HackerRank">HackerRank</option>
                  <option value="GeeksforGeeks">GeeksforGeeks</option>
                  <option value="Codeforces">Codeforces</option>
                  <option value="Custom">Custom / Offsite</option>
                </select>
              </div>

              {/* Difficulty Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                  Difficulty
                </label>
                <select
                  className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                  {...register('difficulty')}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <InputField
              label="Topic"
              placeholder="e.g. Dynamic Programming, Arrays, Graphs"
              error={errors.topic}
              {...register('topic', { required: 'Topic tag is required' })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Solved Date"
                type="date"
                error={errors.solvedDate}
                {...register('solvedDate')}
              />
              <InputField
                label="Revision Date"
                type="date"
                error={errors.revisionDate}
                {...register('revisionDate')}
              />
            </div>

            <InputField
              label="Solution Notes"
              type="textarea"
              placeholder="Key logical steps, algorithmic complexity, or helper patterns..."
              error={errors.notes}
              {...register('notes')}
            />

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/[0.04] shrink-0">
              <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {isEditMode ? 'Save Changes' : 'Log Problem'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DsaProblemModal;
