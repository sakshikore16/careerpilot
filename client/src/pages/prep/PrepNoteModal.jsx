import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiPlus, FiAlertCircle, FiStar } from 'react-icons/fi';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import { createPrepNote, updatePrepNote } from '../../services/prepNoteService';

const PrepNoteModal = ({ isOpen, onClose, note, onSaveSuccess }) => {
  const isEditMode = !!note;
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Rating states (1-5 stars)
  const [rating, setRating] = useState(3);
  const [hoverRating, setHoverRating] = useState(0);

  // Tags states
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      if (note) {
        setValue('companyName', note.companyName);
        setValue('round', note.round);
        setValue('difficulty', note.difficulty);
        setValue('questions', note.questions);
        setValue('answers', note.answers || '');
        setRating(note.rating || 3);
        setTags(note.tags || []);
      } else {
        reset({
          companyName: '',
          round: 'Technical',
          difficulty: 'Medium',
          questions: '',
          answers: ''
        });
        setRating(3);
        setTags([]);
      }
    }
  }, [isOpen, note, setValue, reset]);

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
      rating,
      tags
    };

    let result;
    if (isEditMode) {
      result = await updatePrepNote(note._id, payload);
    } else {
      result = await createPrepNote(payload);
    }

    setIsSubmitting(false);

    if (result.success) {
      onSaveSuccess(result.prepNote, isEditMode);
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
              {isEditMode ? 'Modify Interview Log' : 'Log Interview QA'}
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
              label="Company Name"
              placeholder="e.g. Amazon / Microsoft"
              error={errors.companyName}
              {...register('companyName', { required: 'Company name is required' })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Round Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                  Interview Round
                </label>
                <select
                  className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                  {...register('round')}
                >
                  <option value="OA">Online Assessment (OA)</option>
                  <option value="Technical">Technical Round</option>
                  <option value="System Design">System Design</option>
                  <option value="HR">HR Round</option>
                </select>
              </div>

              {/* Difficulty Selector */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                  Difficulty Level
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

            {/* Questions area */}
            <InputField
              label="Questions Encountered (Supports Markdown)"
              type="textarea"
              placeholder="### Questions Asked&#10;1. Explain Garbage Collection&#10;2. Implement LRU Cache"
              error={errors.questions}
              {...register('questions', { required: 'Question details are required' })}
            />

            {/* Answers area */}
            <InputField
              label="Solutions / Answers (Supports Markdown)"
              type="textarea"
              placeholder="### Solution details / code snippet"
              error={errors.answers}
              {...register('answers')}
            />

            {/* Ratings Stars selector */}
            <div className="flex flex-col gap-1.5 pt-1">
              <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                Self Assessment Rating
              </label>
              <div className="flex items-center gap-1.5 mt-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="focus:outline-none transition-transform duration-100 active:scale-110"
                  >
                    <FiStar 
                      className={`text-xl ${
                        star <= (hoverRating || rating) 
                          ? 'fill-brand-500 text-brand-500' 
                          : 'text-dark-500'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Tag Inputs */}
            <div className="flex flex-col gap-1.5 border-t border-white/[0.04] pt-4 mt-2">
              <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                Tags / Topics
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Operating Systems"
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
                {isEditMode ? 'Save Changes' : 'Log Note'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PrepNoteModal;
