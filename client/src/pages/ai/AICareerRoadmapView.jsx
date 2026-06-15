import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FiMap, FiAward, FiExternalLink, FiCompass, 
  FiCheckSquare, FiAlertCircle, FiInfo, FiPlus 
} from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import Loader from '../../components/common/Loader';
import { generateRoadmap } from '../../services/aiService';

const AICareerRoadmapView = () => {
  const [targetRole, setTargetRole] = useState('');
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!targetRole.trim()) return;

    setLoading(true);
    setError('');
    setRoadmap(null);

    const result = await generateRoadmap(targetRole.trim());
    setLoading(false);

    if (result.success) {
      setRoadmap(result.roadmap);
    } else {
      setError(result.message || 'Error occurred generating career roadmap.');
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <FiMap className="text-brand-500" /> AI Career Roadmap Builder
        </h1>
        <p className="text-xs text-dark-500 font-light mt-0.5">
          Enter any job role — Gemini builds a unique learning plan with skills, projects, and certifications for that role.
        </p>
      </div>

      {/* Generating/Loading UI */}
      {loading ? (
        <div className="h-96 flex flex-col items-center justify-center gap-4 bg-dark-900/50 border border-white/[0.02] rounded-2xl">
          <Loader />
          <p className="text-xs text-dark-400 animate-pulse font-light">Analyzing skill gaps & drafting learning modules...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Setup / Generator panel */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
              <div className="flex flex-col">
                <h2 className="text-sm font-semibold text-white">Generate Roadmap</h2>
                <p className="text-[11px] text-dark-500 mt-0.5">Input a target career role to structure milestone modules.</p>
              </div>

              <form onSubmit={handleGenerate} className="flex flex-col gap-4">
                <InputField
                  label="Target Job Role"
                  placeholder="e.g. Cloud Engineer, DevOps, UI Developer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  required
                />

                <Button 
                  type="submit" 
                  className="w-full mt-1" 
                  disabled={loading || !targetRole.trim()}
                  icon={FiCompass}
                >
                  Create Plan
                </Button>
              </form>

              {error && (
                <div className="flex gap-2 p-3 bg-red-500/5 border border-red-500/10 rounded-lg text-[11px] text-red-400 leading-normal">
                  <FiAlertCircle className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </Card>

            {roadmap && (
              <>
                {/* Recommended Skills */}
                <Card hoverable={false} className="p-5 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
                  <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                    <FiAward className="text-brand-400" /> Target Skills to Master
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {roadmap.recommendedSkills?.map((skill, index) => (
                      <span 
                        key={index}
                        className="text-[10px] px-2.5 py-1 font-semibold bg-dark-800 text-brand-300 border border-brand-500/10 rounded-md"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </Card>

                {/* Recommended Certifications */}
                <Card hoverable={false} className="p-5 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
                  <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                    <FiAward className="text-brand-400" /> Certifications to Pursue
                  </span>
                  <ul className="flex flex-col gap-2.5">
                    {roadmap.recommendedCertifications?.map((cert, index) => (
                      <li key={index} className="flex gap-2 items-start text-xs text-dark-300 font-light leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 mt-1.5" />
                        <span>{cert}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </>
            )}
          </div>

          {/* Timeline / Main details panel */}
          <div className="lg:col-span-2">
            {roadmap ? (
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-6"
              >
                {/* Timeline Card */}
                <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest">
                      Personalized roadmap milestones
                    </span>
                    <h2 className="text-base font-bold text-white mt-0.5">
                      {roadmap.targetRole} Roadmap
                    </h2>
                    {roadmap.createdAt && (
                      <span className="text-[10px] text-dark-500 mt-1">
                        Generated {new Date(roadmap.createdAt).toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Vertical Timeline Structure */}
                  <div className="relative pl-6 border-l border-white/[0.05] flex flex-col gap-8 ml-3 mt-4">
                    {roadmap.timeline?.map((phase, idx) => (
                      <div key={idx} className="relative">
                        {/* Timeline Node Icon/Dot */}
                        <div className="absolute -left-[35px] top-0.5 w-4 h-4 rounded-full bg-dark-950 border-2 border-brand-500 flex items-center justify-center shadow-glow">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                        </div>

                        {/* Phase Content */}
                        <div className="flex flex-col gap-2.5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                            <h3 className="text-xs font-semibold text-white">
                              {phase.phaseTitle}
                            </h3>
                            <span className="text-[10px] px-2 py-0.5 font-bold text-dark-400 bg-dark-950 border border-white/[0.02] rounded shrink-0 w-fit">
                              {phase.duration}
                            </span>
                          </div>

                          <p className="text-xs text-dark-400 font-light leading-relaxed">
                            {phase.description}
                          </p>

                          {/* Phase Resources */}
                          {phase.resources && phase.resources.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-1">
                              {phase.resources.map((res, resIdx) => (
                                <a 
                                  key={resIdx}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] text-dark-300 hover:text-white bg-dark-950 hover:bg-dark-900 border border-white/[0.04] rounded-md transition-colors"
                                >
                                  <span>{res.resourceName}</span>
                                  <FiExternalLink className="text-[9px]" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Recommended Portfolio Projects */}
                <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                      <FiCheckSquare className="text-brand-400" /> Recommended Portfolio Projects
                    </span>
                    <p className="text-[10px] text-dark-500 mt-0.5">
                      Deploy these applications to strengthen your project portfolio index.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    {roadmap.recommendedProjects?.map((proj, index) => (
                      <div 
                        key={index}
                        className="p-4 bg-dark-950 border border-white/[0.03] rounded-xl flex flex-col gap-2 justify-between"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider">Project Idea #{index + 1}</span>
                          <span className="text-xs font-semibold text-white leading-snug">{proj}</span>
                        </div>
                        
                        <div className="flex justify-end mt-3 pt-2 border-t border-white/[0.02]">
                          <a 
                            href="/dashboard/projects"
                            className="text-[9px] font-semibold text-dark-400 hover:text-white flex items-center gap-1"
                          >
                            Go to Portfolio <FiPlus className="text-xs" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            ) : (
              <Card hoverable={false} className="p-8 bg-dark-900 border border-white/[0.03] text-center flex flex-col items-center gap-4 h-full justify-center min-h-[400px]">
                <FiMap className="text-4xl text-dark-600" />
                <div>
                  <h2 className="text-sm font-semibold text-white">No Roadmap Generated</h2>
                  <p className="text-xs text-dark-500 mt-1 max-w-sm mx-auto leading-relaxed">
                    Choose your target career path and build a personalized roadmap to align your skillsets.
                  </p>
                </div>
              </Card>
            )}
          </div>

        </div>
      )}
    </div>
  );
};

export default AICareerRoadmapView;
