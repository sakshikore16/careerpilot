import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiPlus, FiAlertCircle, FiImage, FiTrash } from 'react-icons/fi';
import InputField from '../../components/common/InputField';
import Button from '../../components/common/Button';
import { createProject, updateProject } from '../../services/projectService';

const ProjectModal = ({ isOpen, onClose, project, onSaveSuccess }) => {
  const isEditMode = !!project;
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Tech stack state
  const [techStack, setTechStack] = useState([]);
  const [techInput, setTechInput] = useState('');

  // Screenshot states
  const [selectedImages, setSelectedImages] = useState([]);
  const [existingScreenshots, setExistingScreenshots] = useState([]);
  const [deletedPublicIds, setDeletedPublicIds] = useState([]);

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setSelectedImages([]);
      setDeletedPublicIds([]);

      if (project) {
        setValue('name', project.name);
        setValue('description', project.description);
        setValue('githubLink', project.githubLink || '');
        setValue('liveDemo', project.liveDemo || '');
        setValue('status', project.status);

        const formattedStart = project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '';
        setValue('startDate', formattedStart);

        const formattedEnd = project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '';
        setValue('endDate', formattedEnd);

        setTechStack(project.techStack || []);
        setExistingScreenshots(
          project.screenshots?.map((url, idx) => ({
            url,
            publicId: project.screenshotPublicIds[idx]
          })) || []
        );
      } else {
        reset({
          name: '',
          description: '',
          githubLink: '',
          liveDemo: '',
          status: 'Completed',
          startDate: '',
          endDate: ''
        });
        setTechStack([]);
        setExistingScreenshots([]);
      }
    }
  }, [isOpen, project, setValue, reset]);

  const addTech = (e) => {
    e.preventDefault();
    const cleanTech = techInput.trim();
    if (cleanTech && !techStack.includes(cleanTech)) {
      setTechStack([...techStack, cleanTech]);
      setTechInput('');
    }
  };

  const removeTech = (techToRemove) => {
    setTechStack(techStack.filter(t => t !== techToRemove));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const validImages = files.filter(file => {
      const isImg = file.type.startsWith('image/');
      const isUnderLimit = file.size <= 3 * 1024 * 1024; // 3MB limit
      return isImg && isUnderLimit;
    });

    if (validImages.length + selectedImages.length + existingScreenshots.length > 3) {
      setErrorMsg('You can upload a maximum of 3 project screenshots.');
      return;
    }

    setErrorMsg('');
    setSelectedImages([...selectedImages, ...validImages]);
  };

  const removeSelectedImage = (idx) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== idx));
  };

  const removeExistingScreenshot = (publicId) => {
    setDeletedPublicIds([...deletedPublicIds, publicId]);
    setExistingScreenshots(existingScreenshots.filter(img => img.publicId !== publicId));
  };

  const onSubmit = async (data) => {
    setErrorMsg('');
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('githubLink', data.githubLink);
    formData.append('liveDemo', data.liveDemo);
    formData.append('status', data.status);
    formData.append('startDate', data.startDate);
    formData.append('endDate', data.endDate);
    
    // Append techStack as array
    formData.append('techStack', JSON.stringify(techStack));

    // Append images
    selectedImages.forEach(file => {
      formData.append('screenshots', file);
    });

    // If edit mode, append deleted screenshot public IDs
    if (isEditMode) {
      formData.append('deleteScreenshotIds', JSON.stringify(deletedPublicIds));
    }

    let result;
    if (isEditMode) {
      result = await updateProject(project._id, formData);
    } else {
      result = await createProject(formData);
    }

    setIsSubmitting(false);

    if (result.success) {
      onSaveSuccess(result.project, isEditMode);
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
              {isEditMode ? 'Modify Project Log' : 'Add Project Showcase'}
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
              label="Project Name"
              placeholder="e.g. CareerPilot SaaS App"
              error={errors.name}
              {...register('name', { required: 'Project name is required' })}
            />

            <InputField
              label="Description"
              type="textarea"
              placeholder="Features, architecture, and deployment logistics..."
              error={errors.description}
              {...register('description', { required: 'Project description is required' })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="GitHub URL"
                placeholder="https://github.com/..."
                error={errors.githubLink}
                {...register('githubLink')}
              />
              <InputField
                label="Live Demo URL"
                placeholder="https://myproject.vercel.app"
                error={errors.liveDemo}
                {...register('liveDemo')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InputField
                label="Start Date"
                type="date"
                {...register('startDate')}
              />
              <InputField
                label="End Date"
                type="date"
                {...register('endDate')}
              />
              
              {/* Status */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                  Status
                </label>
                <select
                  className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                  {...register('status')}
                >
                  <option value="Completed">Completed</option>
                  <option value="In Progress">In Progress</option>
                </select>
              </div>
            </div>

            {/* Tech Stack Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                Tech Stack
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Next.js"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  className="flex-1 bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200"
                />
                <Button size="sm" variant="secondary" onClick={addTech} icon={FiPlus}>
                  Add
                </Button>
              </div>

              {/* Added tech tags */}
              <div className="flex flex-wrap gap-1.5 mt-1">
                {techStack.map((t, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-dark-800 border border-white/[0.05] rounded-full text-xs text-dark-300"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => removeTech(t)}
                      className="hover:text-red-400 focus:outline-none"
                    >
                      <FiX className="text-[10px]" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Screenshots uploads (limit 3) */}
            <div className="flex flex-col gap-2 pt-2 border-t border-white/[0.04]">
              <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                Screenshots (Max 3)
              </label>

              {/* Upload Input */}
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                  id="screenshot-file-input"
                />
                <label
                  htmlFor="screenshot-file-input"
                  className="flex items-center gap-2 px-3 py-2 bg-dark-950 border border-white/[0.08] hover:border-brand-500 rounded-lg text-xs text-dark-300 hover:text-white cursor-pointer transition-colors"
                >
                  <FiImage /> Upload Images
                </label>
                <span className="text-[10px] text-dark-500 font-light">
                  Images under 3MB each
                </span>
              </div>

              {/* Display existing screenshots */}
              {existingScreenshots.length > 0 && (
                <div className="flex flex-col gap-1.5 mt-1.5">
                  <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Existing Screenshots</span>
                  <div className="flex flex-wrap gap-2">
                    {existingScreenshots.map((img, idx) => (
                      <div key={idx} className="relative w-16 h-16 rounded border border-white/[0.08] overflow-hidden group">
                        <img src={img.url} alt="project preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeExistingScreenshot(img.publicId)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-red-400 transition-opacity focus:outline-none"
                          title="Delete screenshot"
                        >
                          <FiTrash className="text-sm" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Display newly selected screenshots */}
              {selectedImages.length > 0 && (
                <div className="flex flex-col gap-1.5 mt-1.5">
                  <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">New Screenshots to Upload</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedImages.map((file, idx) => (
                      <div key={idx} className="relative w-16 h-16 rounded border border-white/[0.08] overflow-hidden group">
                        <img 
                          src={URL.createObjectURL(file)} 
                          alt="upload preview" 
                          className="w-full h-full object-cover" 
                        />
                        <button
                          type="button"
                          onClick={() => removeSelectedImage(idx)}
                          className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-red-400 transition-opacity focus:outline-none"
                        >
                          <FiX className="text-base" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/[0.04] shrink-0">
              <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {isEditMode ? 'Save Changes' : 'Add Project'}
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProjectModal;
