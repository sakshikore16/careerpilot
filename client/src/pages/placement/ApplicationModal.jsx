import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiAlertCircle } from 'react-icons/fi';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import { createApplication, updateApplication } from '../../services/applicationService';

const ApplicationModal = ({ isOpen, onClose, application, onSaveSuccess }) => {
  const isEditMode = !!application;
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, setValue, reset, watch, formState: { errors } } = useForm();
  
  // Watch status to dynamically toggle interview date field visibility
  const statusValue = watch('status');
  const needsInterviewDate = ['Online Assessment', 'Interview', 'HR Round'].includes(statusValue);

  // Load application details on mount / update
  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      if (application) {
        setValue('company', application.company);
        setValue('role', application.role);
        setValue('packageLPA', application.packageLPA);
        setValue('location', application.location);
        setValue('status', application.status);
        setValue('notes', application.notes || '');

        const formattedAppDate = application.applicationDate ? new Date(application.applicationDate).toISOString().split('T')[0] : '';
        setValue('applicationDate', formattedAppDate);

        const formattedIntDate = application.interviewDate ? new Date(application.interviewDate).toISOString().slice(0, 16) : '';
        setValue('interviewDate', formattedIntDate);
      } else {
        reset({
          company: '',
          role: '',
          packageLPA: '',
          location: '',
          status: 'Applied',
          notes: '',
          applicationDate: new Date().toISOString().split('T')[0],
          interviewDate: ''
        });
      }
    }
  }, [isOpen, application, setValue, reset]);

  const onSubmit = async (data) => {
    setErrorMsg('');
    setIsSubmitting(true);

    const payload = {
      ...data,
      packageLPA: Number(data.packageLPA),
      // Set interviewDate to null if status does not require it
      interviewDate: needsInterviewDate && data.interviewDate ? new Date(data.interviewDate) : null
    };

    let result;
    if (isEditMode) {
      result = await updateApplication(application._id, payload);
    } else {
      result = await createApplication(payload);
    }

    setIsSubmitting(false);

    if (result.success) {
      onSaveSuccess(result.application, isEditMode);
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
              {isEditMode ? 'Modify Job Log' : 'Log Job Application'}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Company Name"
                placeholder="Google"
                error={errors.company}
                {...register('company', { required: 'Company name is required' })}
              />
              <InputField
                label="Job Role"
                placeholder="Software Engineer Intern"
                error={errors.role}
                {...register('role', { required: 'Job role is required' })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Package (CTC in LPA)"
                type="number"
                step="0.1"
                placeholder="e.g. 18.5"
                error={errors.packageLPA}
                {...register('packageLPA', { 
                  required: 'Package is required',
                  min: { value: 0, message: 'Package cannot be negative' }
                })}
              />
              <InputField
                label="Location"
                placeholder="Bangalore / Remote"
                error={errors.location}
                {...register('location', { required: 'Location is required' })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Application Date"
                type="date"
                error={errors.applicationDate}
                {...register('applicationDate', { required: 'Application date is required' })}
              />

              {/* Status Dropdown */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                  Status
                </label>
                <select
                  className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                  {...register('status')}
                >
                  <option value="Wishlist">Wishlist</option>
                  <option value="Applied">Applied</option>
                  <option value="Online Assessment">Online Assessment</option>
                  <option value="Interview">Technical Interview</option>
                  <option value="HR Round">HR Round</option>
                  <option value="Offer">Offer</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            {/* Conditional Interview Date Picker */}
            {needsInterviewDate && (
              <InputField
                label="Schedule (Date & Time)"
                type="datetime-local"
                error={errors.interviewDate}
                {...register('interviewDate')}
              />
            )}

            <InputField
              label="Notes"
              type="textarea"
              placeholder="Referrals, preparation strategies, or round logs..."
              error={errors.notes}
              {...register('notes')}
            />

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/[0.04] shrink-0">
              <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {isEditMode ? 'Save Changes' : 'Log Application'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ApplicationModal;
