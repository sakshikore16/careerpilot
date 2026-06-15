import React, { useState, useEffect } from 'react';
import { 
  FiFolder, FiPlus, FiGithub, FiExternalLink, FiCalendar, 
  FiTrash2, FiEdit3, FiChevronLeft, FiChevronRight, FiAlertCircle 
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import ProjectModal from './ProjectModal';
import { fetchProjects, deleteProject } from '../../services/projectService';

const ProjectsView = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null); // Edit Mode
  const [activeDetailProject, setActiveDetailProject] = useState(null); // Detail Popup
  const [activeImageIdx, setActiveImageIdx] = useState(0); // Carousel index

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    const result = await fetchProjects();
    setLoading(false);
    if (result.success) {
      setProjects(result.projects);
    } else {
      setError(result.message);
    }
  };

  const handleEditClick = (e, project) => {
    e.stopPropagation();
    setSelectedProject(project);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedProject(null);
    setModalOpen(true);
  };

  const handleDeleteClick = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this project log?')) {
      const result = await deleteProject(id);
      if (result.success) {
        setProjects(projects.filter(p => p._id !== id));
        if (activeDetailProject?._id === id) {
          setActiveDetailProject(null);
        }
      }
    }
  };

  const handleModalSave = (savedProj, isEditMode) => {
    if (isEditMode) {
      setProjects(projects.map(p => p._id === savedProj._id ? savedProj : p));
      if (activeDetailProject?._id === savedProj._id) {
        setActiveDetailProject(savedProj);
      }
    } else {
      setProjects([savedProj, ...projects]);
    }
  };

  const formatDateRange = (start, end) => {
    if (!start) return '';
    const format = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    return `${format(start)} - ${end ? format(end) : 'Present'}`;
  };

  // Carousel helpers for Detail Modal
  const nextImage = () => {
    const len = activeDetailProject?.screenshots?.length || 0;
    if (len > 0) {
      setActiveImageIdx((activeImageIdx + 1) % len);
    }
  };

  const prevImage = () => {
    const len = activeDetailProject?.screenshots?.length || 0;
    if (len > 0) {
      setActiveImageIdx((activeImageIdx - 1 + len) % len);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white select-none">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FiFolder className="text-brand-500" /> Project Portfolio
          </h1>
          <p className="text-xs text-dark-500 font-light mt-0.5">Showcase your coding milestones and deployment roadmaps.</p>
        </div>

        <Button size="sm" onClick={handleAddClick} icon={FiPlus}>
          Add Project
        </Button>
      </div>

      {/* Grid List Content */}
      {loading ? (
        <div className="py-20 flex justify-center"><Loader /></div>
      ) : error ? (
        <div className="py-12 text-center text-red-400 flex flex-col items-center gap-2">
          <FiAlertCircle className="text-3xl" />
          <span>{error}</span>
        </div>
      ) : projects.length === 0 ? (
        <Card hoverable={false} className="py-20 border border-dashed border-white/[0.08] bg-transparent flex flex-col items-center gap-3">
          <FiFolder className="text-4xl text-dark-600" />
          <div className="flex flex-col items-center gap-1">
            <span className="text-sm font-semibold text-white">No projects showcases logged</span>
            <span className="text-xs text-dark-500 font-light">Add projects to showcase tech stacks and screenshots.</span>
          </div>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {projects.map((project) => (
            <Card 
              key={project._id} 
              hoverable={true} 
              onClick={() => {
                setActiveDetailProject(project);
                setActiveImageIdx(0);
              }}
              className="flex flex-col justify-between border border-white/[0.03] gap-5 bg-dark-900/40 relative overflow-hidden group min-h-[320px]"
            >
              <div className="flex flex-col gap-4">
                {/* Image Preview if exists */}
                {project.screenshots?.length > 0 ? (
                  <div className="w-full h-36 rounded-lg overflow-hidden border border-white/[0.05] relative shrink-0">
                    <img 
                      src={project.screenshots[0]} 
                      alt={project.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="w-full h-36 rounded-lg bg-dark-950 border border-white/[0.04] flex items-center justify-center text-dark-600 shrink-0">
                    <FiFolder className="text-3xl" />
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="text-sm font-semibold text-white truncate">{project.name}</h3>
                    
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                      project.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' :
                      'bg-brand-500/10 text-brand-400 border border-brand-500/15'
                    }`}>
                      {project.status}
                    </span>
                  </div>
                  <p className="text-xs text-dark-400 font-light line-clamp-3 leading-relaxed">
                    {project.description}
                  </p>
                </div>
              </div>

              {/* Lower Section: Tech tags and actions */}
              <div className="flex flex-col gap-4 border-t border-white/[0.04] pt-4 mt-2">
                {/* Tech Badges */}
                {project.techStack?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.slice(0, 3).map((t, idx) => (
                      <span key={idx} className="text-[10px] text-dark-300 bg-white/[0.03] px-2 py-0.5 rounded border border-white/[0.04]">
                        {t}
                      </span>
                    ))}
                    {project.techStack.length > 3 && (
                      <span className="text-[10px] text-dark-500 px-1 py-0.5 font-light">
                        +{project.techStack.length - 3} more
                      </span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-4">
                  {/* Date range */}
                  <span className="text-[10px] text-dark-500 font-light flex items-center gap-1">
                    <FiCalendar /> {formatDateRange(project.startDate, project.endDate)}
                  </span>

                  {/* Links & Controls */}
                  <div className="flex items-center gap-2.5">
                    {project.githubLink && (
                      <a
                        href={project.githubLink}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 text-dark-400 hover:text-white transition-colors"
                        title="GitHub Link"
                      >
                        <FiGithub className="text-sm" />
                      </a>
                    )}
                    {project.liveDemo && (
                      <a
                        href={project.liveDemo}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 text-dark-400 hover:text-white transition-colors"
                        title="Live Demo"
                      >
                        <FiExternalLink className="text-sm" />
                      </a>
                    )}

                    <button
                      onClick={(e) => handleEditClick(e, project)}
                      className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded border border-white/[0.04] transition-all ml-1.5"
                      title="Edit Log"
                    >
                      <FiEdit3 className="text-xs" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteClick(e, project._id)}
                      className="p-1 hover:bg-red-500/10 text-dark-400 hover:text-red-400 rounded border border-white/[0.04] transition-all"
                      title="Delete Log"
                    >
                      <FiTrash2 className="text-xs" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </motion.div>
      )}

      {/* Project Creation/Edit Modal */}
      <ProjectModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        project={selectedProject}
        onSaveSuccess={handleModalSave}
      />

      {/* Project Detail Overlay Popup */}
      <AnimatePresence>
        {activeDetailProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveDetailProject(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Content panel */}
            <motion.div
              initial={{ y: 20, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 20, scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-[600px] bg-dark-900 border border-white/[0.06] rounded-xl shadow-premium relative z-10 flex flex-col max-h-[85vh] overflow-hidden"
            >
              {/* Image Carousel Header */}
              {activeDetailProject.screenshots?.length > 0 ? (
                <div className="w-full h-60 bg-dark-950 border-b border-white/[0.04] relative shrink-0">
                  <img 
                    src={activeDetailProject.screenshots[activeImageIdx]} 
                    alt="screenshot detail" 
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Left / Right Carousel arrows */}
                  {activeDetailProject.screenshots.length > 1 && (
                    <>
                      <button 
                        onClick={prevImage}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-dark-900/60 border border-white/[0.05] text-white hover:bg-dark-950 transition-colors focus:outline-none"
                      >
                        <FiChevronLeft className="text-lg" />
                      </button>
                      <button 
                        onClick={nextImage}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-dark-900/60 border border-white/[0.05] text-white hover:bg-dark-950 transition-colors focus:outline-none"
                      >
                        <FiChevronRight className="text-lg" />
                      </button>
                    </>
                  )}

                  {/* Indicator Dots */}
                  <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5">
                    {activeDetailProject.screenshots.map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-2 h-2 rounded-full ${i === activeImageIdx ? 'bg-brand-500' : 'bg-dark-500'}`}
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Detail Contents */}
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight">
                      {activeDetailProject.name}
                    </h3>
                    <span className="text-[10px] text-dark-500 font-light flex items-center gap-1 mt-1">
                      <FiCalendar /> {formatDateRange(activeDetailProject.startDate, activeDetailProject.endDate)}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => setActiveDetailProject(null)}
                    className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded-lg transition-colors focus:outline-none"
                  >
                    <FiX className="text-lg" />
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-dark-500 uppercase tracking-wider">Project Scope</span>
                  <p className="text-sm text-dark-300 font-light leading-relaxed whitespace-pre-line">
                    {activeDetailProject.description}
                  </p>
                </div>

                {/* Tech tags */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-dark-500 uppercase tracking-wider">Technologies</span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeDetailProject.techStack?.map((t, idx) => (
                      <span key={idx} className="text-xs text-dark-200 bg-white/[0.03] px-2.5 py-1 rounded border border-white/[0.04]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom details links */}
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/[0.04]">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    activeDetailProject.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    'bg-brand-500/10 text-brand-400 border-brand-500/20'
                  }`}>
                    {activeDetailProject.status}
                  </span>

                  <div className="flex gap-4">
                    {activeDetailProject.githubLink && (
                      <a 
                        href={activeDetailProject.githubLink}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-xs font-semibold text-dark-300 hover:text-white transition-colors"
                      >
                        <FiGithub /> GitHub Code
                      </a>
                    )}
                    {activeDetailProject.liveDemo && (
                      <a 
                        href={activeDetailProject.liveDemo}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 text-xs font-semibold text-brand-400 hover:text-brand-300 transition-colors"
                      >
                        <FiExternalLink /> Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectsView;
