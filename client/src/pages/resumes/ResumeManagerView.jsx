import React, { useState, useEffect, useRef } from 'react';
import { 
  FiFileText, FiUploadCloud, FiTrash2, FiDownload, FiCheck, 
  FiClock, FiStar, FiAlertCircle, FiEye, FiZap, FiAward, FiTrendingUp,
  FiCheckCircle, FiCopy, FiRefreshCw, FiInfo
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import InputField from '../../components/common/InputField';
import { fetchResumes, uploadResume, deleteResume, setPrimaryResume } from '../../services/resumeService';
import { analyzeResume } from '../../services/aiService';

const ResumeManagerView = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // Upload States
  const [selectedFile, setSelectedFile] = useState(null);
  const [resumeName, setResumeName] = useState('');
  const [resumeType, setResumeType] = useState('General');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [previewUrl, setPreviewUrl] = useState('');
  const [previewResume, setPreviewResume] = useState(null);
  const [showIframe, setShowIframe] = useState(false);

  useEffect(() => {
    setShowIframe(false);
  }, [previewResume]);

  // AI analysis state
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [resumeUsed, setResumeUsed] = useState(null);
  const [aiError, setAiError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    loadResumes();
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const runAnalysis = async (force = false) => {
    if (!force && !previewResume && resumes.length === 0) {
      setAiError('Upload a resume and set it as primary before running AI analysis.');
      return;
    }
    setAnalyzing(true);
    setAiError('');
    const result = await analyzeResume();
    setAnalyzing(false);
    if (result.success) {
      setAnalysis(result.analysis);
      setResumeUsed(result.resumeUsed);
    } else {
      setAnalysis(null);
      setAiError(result.message);
    }
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'stroke-emerald-500 text-emerald-400';
    if (score >= 60) return 'stroke-amber-500 text-amber-400';
    return 'stroke-red-500 text-red-400';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (score >= 60) return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-red-500/10 text-red-400 border-red-500/20';
  };

  const loadResumes = async () => {
    setLoading(true);
    setErrorMsg('');
    const result = await fetchResumes();
    setLoading(false);
    if (result.success) {
      setResumes(result.resumes);
      const primary = result.resumes.find(r => r.isPrimary);
      setPreviewResume(primary || null);
    } else {
      setErrorMsg(result.message);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setErrorMsg('Only PDF files are allowed.');
        setSelectedFile(null);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('File size must not exceed 5 MB.');
        setSelectedFile(null);
        return;
      }
      setErrorMsg('');
      setSelectedFile(file);
      // Pre-fill resume name with file name (without extension)
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setResumeName(cleanName);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setErrorMsg('Only PDF files are allowed.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg('File size must not exceed 5 MB.');
        return;
      }
      setErrorMsg('');
      setSelectedFile(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setResumeName(cleanName);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile || !resumeName.trim()) {
      setErrorMsg('Please select a PDF file and specify a name.');
      return;
    }

    setUploading(true);
    setErrorMsg('');
    setSuccessMsg('');

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('name', resumeName.trim());
    formData.append('resumeType', resumeType);

    const result = await uploadResume(formData);
    setUploading(false);

    if (result.success) {
      setSuccessMsg('Resume version uploaded successfully.');
      setSelectedFile(null);
      setResumeName('');
      setResumeType('General');
      setResumes([result.resume, ...resumes.map(r => ({ ...r, isPrimary: result.resume.isPrimary ? false : r.isPrimary }))]);
      if (result.resume.isPrimary) setPreviewResume(result.resume);
      setTimeout(() => setSuccessMsg(''), 4000);
      await runAnalysis(true);
    } else {
      setErrorMsg(result.message);
    }
  };

  const handleSetPrimary = async (id) => {
    setErrorMsg('');
    setSuccessMsg('');
    
    const result = await setPrimaryResume(id);
    if (result.success) {
      setSuccessMsg('Primary resume configured.');
      const updated = resumes.map(r => r._id === id ? { ...r, isPrimary: true } : { ...r, isPrimary: false });
      setResumes(updated);
      setPreviewResume(updated.find(r => r.isPrimary) || null);
      setTimeout(() => setSuccessMsg(''), 4000);
      setAnalysis(null);
    } else {
      setErrorMsg(result.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this resume version?')) {
      setErrorMsg('');
      setSuccessMsg('');
      
      const result = await deleteResume(id);
      if (result.success) {
        setSuccessMsg('Resume version deleted.');
        // Re-sync items
        setResumes(resumes.filter(r => r._id !== id));
        
        // If we deleted the primary, the backend auto-assigns another one. Reload to match.
        const wasPrimary = resumes.find(r => r._id === id)?.isPrimary;
        if (wasPrimary && resumes.length > 1) {
          loadResumes();
        }

        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setErrorMsg(result.message);
      }
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white">
      
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <FiFileText className="text-brand-500" /> Resume & AI Scanner
        </h1>
        <p className="text-xs text-dark-500 font-light mt-0.5">Upload PDF versions, preview live, and get a real-time Gemini ATS score on your primary resume.</p>
      </div>

      {/* Inline Notifications */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium rounded-lg flex items-center gap-2">
          <FiCheck className="text-base shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-lg flex items-center gap-2">
          <FiAlertCircle className="text-base shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left column: PDF upload panel */}
        <Card hoverable={false} className="flex flex-col gap-5 border border-white/[0.03] bg-dark-900/60">
          <h2 className="text-sm font-semibold text-white tracking-tight uppercase tracking-wider text-dark-400">
            Upload Resume
          </h2>

          <form onSubmit={handleUploadSubmit} className="flex flex-col gap-4">
            
            {/* Drag & Drop Box */}
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/[0.08] hover:border-brand-500/50 bg-dark-950 hover:bg-dark-900/30 rounded-xl p-6 flex flex-col items-center gap-3 text-center cursor-pointer transition-all duration-200"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <FiUploadCloud className="text-3xl text-dark-500" />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-white">
                  {selectedFile ? selectedFile.name : 'Select or drag PDF here'}
                </span>
                <span className="text-[10px] text-dark-500">
                  PDF format only (Max size 5 MB)
                </span>
              </div>
            </div>

            {/* Resume metadata details */}
            <InputField
              label="Version Name"
              placeholder="e.g. Backend Developer Resume"
              value={resumeName}
              onChange={(e) => setResumeName(e.target.value)}
              disabled={!selectedFile}
            />

            {/* Type selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-dark-400 tracking-wide uppercase">
                Resume Type / Focus
              </label>
              <select
                value={resumeType}
                onChange={(e) => setResumeType(e.target.value)}
                disabled={!selectedFile}
                className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-all duration-200 disabled:opacity-50"
              >
                <option value="General">General</option>
                <option value="Front-End">Front-End Focus</option>
                <option value="Backend">Backend Focus</option>
                <option value="Full-Stack">Full-Stack Focus</option>
              </select>
            </div>

            <Button 
              type="submit" 
              className="w-full mt-2" 
              disabled={!selectedFile} 
              isLoading={uploading}
            >
              Upload Version
            </Button>

            {previewUrl && (
              <div className="flex flex-col gap-2 mt-1">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-wider flex items-center gap-1">
                  <FiEye /> Live Preview
                </span>
                <iframe
                  title="Resume preview"
                  src={previewUrl}
                  className="w-full h-64 rounded-lg border border-white/[0.06] bg-white"
                />
              </div>
            )}

          </form>
        </Card>

        {previewResume && (
          <Card hoverable={false} className="flex flex-col gap-3 border border-white/[0.03] bg-dark-900/60">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white tracking-tight">Primary Resume</h2>
              <span className="text-[10px] text-emerald-400 font-bold uppercase">Active</span>
            </div>
            <p className="text-xs text-dark-400">{previewResume.name} · {previewResume.resumeType}</p>
            {showIframe ? (
              <div className="relative">
                <iframe
                  title="Primary resume"
                  src={previewResume.cloudinaryUrl}
                  className="w-full h-72 rounded-lg border border-white/[0.06] bg-white"
                />
                <button
                  onClick={() => setShowIframe(false)}
                  className="absolute top-2 right-2 px-2 py-1 bg-dark-950/80 hover:bg-dark-950 text-white text-[10px] font-semibold rounded border border-white/[0.1] transition-all"
                >
                  Hide Preview
                </button>
              </div>
            ) : (
              <div className="w-full h-72 rounded-lg border border-white/[0.06] bg-dark-950 flex flex-col items-center justify-center gap-3 p-4">
                <FiFileText className="text-4xl text-brand-400" />
                <span className="text-xs text-dark-300 font-light truncate max-w-full px-4">
                  {previewResume.name}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowIframe(true)}
                    className="px-3 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-[11px] font-semibold rounded-lg border border-brand-500/20 transition-all"
                  >
                    Preview Inline
                  </button>
                  <a
                    href={previewResume.cloudinaryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-dark-800 hover:bg-dark-750 text-dark-300 hover:text-white text-[11px] font-semibold rounded-lg border border-white/[0.06] transition-all"
                  >
                    Open PDF
                  </a>
                </div>
              </div>
            )}
            <Button size="sm" variant="glass" className="w-full" icon={FiZap} onClick={runAnalysis} disabled={analyzing}>
              {analyzing ? 'Analyzing...' : 'Run AI ATS Scan'}
            </Button>
          </Card>
        )}

        {/* Right column: Version Grid List */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <h2 className="text-sm font-semibold text-white tracking-tight uppercase tracking-wider text-dark-400">
            Resume Versions
          </h2>

          {loading ? (
            <div className="py-16 flex justify-center"><Loader /></div>
          ) : resumes.length === 0 ? (
            <Card hoverable={false} className="py-20 border border-dashed border-white/[0.08] bg-transparent flex flex-col items-center gap-3">
              <FiFileText className="text-4xl text-dark-600" />
              <div className="flex flex-col items-center gap-1">
                <span className="text-sm font-semibold text-white">No resume versions found</span>
                <span className="text-xs text-dark-500 font-light">Upload your first resume version on the left panel.</span>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {resumes.map((resume) => (
                <Card 
                  key={resume._id} 
                  hoverable={false} 
                  className="p-5 border border-white/[0.03] bg-dark-900/40 flex flex-col gap-4 justify-between"
                >
                  <div className="flex flex-col gap-2.5">
                    <div className="flex justify-between items-start gap-2">
                      <div className="p-2 bg-brand-500/10 rounded-lg text-brand-400 text-lg">
                        <FiFileText />
                      </div>
                      
                      {/* Primary Indicator Badge */}
                      {resume.isPrimary ? (
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400">
                          <FiCheck className="text-[10px]" /> Primary
                        </span>
                      ) : (
                        <button
                        onClick={() => {
                          handleSetPrimary(resume._id);
                          setPreviewResume(resume);
                        }}
                          className="flex items-center gap-1 px-2.5 py-0.5 rounded-full hover:bg-dark-800 border border-white/[0.05] text-[10px] text-dark-400 hover:text-white transition-all focus:outline-none"
                          title="Make Primary Version"
                        >
                          <FiStar className="text-[10px]" /> Make Primary
                        </button>
                      )}
                    </div>

                    <div className="mt-1">
                      <h4 className="text-sm font-semibold text-white line-clamp-1">{resume.name}</h4>
                      <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider bg-brand-500/5 px-2 py-0.5 rounded mt-1.5 inline-block">
                        {resume.resumeType} Focus
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/[0.04] pt-4 mt-1">
                    {/* Upload Date */}
                    <span className="text-[10px] text-dark-500 font-light flex items-center gap-1">
                      <FiClock /> {formatDate(resume.createdAt)}
                    </span>

                    {/* Download & Delete Actions */}
                    <div className="flex items-center gap-2">
                      {/* Direct PDF Download / View link */}
                      <a 
                        href={resume.cloudinaryUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        className="p-1.5 hover:bg-dark-800 text-dark-400 hover:text-white rounded border border-white/[0.04] transition-colors"
                        title="Download PDF"
                      >
                        <FiDownload className="text-sm" />
                      </a>
                      
                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(resume._id)}
                        className="p-1.5 hover:bg-red-500/10 text-dark-400 hover:text-red-400 rounded border border-white/[0.04] transition-colors focus:outline-none"
                        title="Delete Version"
                      >
                        <FiTrash2 className="text-sm" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* AI ATS Analysis — combined with upload */}
      <div className="border-t border-white/[0.04] pt-8 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <FiZap className="text-brand-500" /> AI ATS Score & Feedback
            </h2>
            <p className="text-xs text-dark-500 font-light mt-0.5">
              Scans your primary resume PDF + profile via Gemini. Score updates each time you re-scan.
            </p>
          </div>
          <Button size="sm" onClick={() => runAnalysis(true)} disabled={analyzing || resumes.length === 0} icon={FiRefreshCw}>
            {analyzing ? 'Scanning...' : 'Re-scan Resume'}
          </Button>
        </div>

        {resumeUsed && (
          <div className="flex gap-3 p-4 bg-dark-900 border border-white/[0.03] rounded-xl text-dark-400 text-xs leading-relaxed">
            <FiInfo className="text-brand-400 text-lg shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-white">Last scanned: </span>
              {resumeUsed.name} ({resumeUsed.resumeType})
              {resumeUsed.hasText ? ' — PDF text extracted.' : ' — PDF text unavailable; profile used.'}
            </div>
          </div>
        )}

        {aiError && (
          <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-xl flex flex-col items-center gap-3 text-center">
            <FiAlertCircle className="text-2xl text-red-500" />
            <p className="text-sm text-white">{aiError}</p>
            <Button size="xs" onClick={() => runAnalysis(true)}>Try Again</Button>
          </div>
        )}

        {analyzing ? (
          <div className="h-72 flex flex-col items-center justify-center gap-4 bg-dark-900/50 border border-white/[0.02] rounded-2xl">
            <Loader />
            <p className="text-xs text-dark-400 animate-pulse font-light">Gemini is reading your resume...</p>
          </div>
        ) : analysis ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            <div className="flex flex-col gap-6">
              <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col items-center text-center gap-4">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest">ATS Score</span>
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" className="stroke-dark-800" strokeWidth="8" fill="transparent" />
                    <motion.circle
                      cx="50" cy="50" r="42"
                      className={getScoreColor(analysis.score)}
                      strokeWidth="8" fill="transparent"
                      strokeDasharray="263.89"
                      initial={{ strokeDashoffset: 263.89 }}
                      animate={{ strokeDashoffset: 263.89 - (263.89 * analysis.score) / 100 }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-extrabold text-white">{analysis.score}</span>
                    <span className="text-[9px] text-dark-500 font-bold uppercase">/ 100</span>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getScoreBg(analysis.score)}`}>
                  {analysis.score >= 80 ? 'Strong Resume' : analysis.score >= 60 ? 'Needs Work' : 'Major Gaps'}
                </div>
              </Card>

              <Card hoverable={false} className="p-5 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                  <FiAward className="text-brand-400" /> Skills to Add
                </span>
                <div className="flex flex-wrap gap-2">
                  {analysis.recommendedSkills?.map((skill, i) => (
                    <span key={i} className="text-[10px] px-2.5 py-1 bg-dark-800 text-dark-200 border border-white/[0.03] rounded-md">{skill}</span>
                  ))}
                </div>
              </Card>

              <Card hoverable={false} className="p-5 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                  <FiCheckCircle className="text-brand-400" /> ATS Tips
                </span>
                <ul className="flex flex-col gap-3">
                  {analysis.atsSuggestions?.map((tip, i) => (
                    <li key={i} className="flex gap-2.5 text-xs text-dark-400 font-light leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 mt-1.5" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-6">
              <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03]">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                  <FiTrendingUp className="text-brand-400" /> Summary
                </span>
                <p className="text-xs text-dark-300 font-light leading-relaxed mt-3 whitespace-pre-line">{analysis.summary}</p>
              </Card>

              <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest">Bullet Point Fixes</span>
                {analysis.weakBulletPoints?.map((bp, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-dark-950 border border-white/[0.03] rounded-xl">
                    <div>
                      <span className="text-[9px] font-bold text-red-400 uppercase">Weak</span>
                      <p className="text-xs text-dark-400 italic mt-1 border-l-2 border-red-500/30 pl-3">"{bp.original}"</p>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-emerald-400 uppercase">Improved</span>
                      <p className="text-xs text-white mt-1 border-l-2 border-emerald-500/30 pl-3">"{bp.improvement}"</p>
                      <button
                        onClick={() => handleCopy(bp.improvement, index)}
                        className="mt-2 flex items-center gap-1 text-[10px] text-dark-400 hover:text-white"
                      >
                        <FiCopy /> {copiedIndex === index ? 'Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          </motion.div>
        ) : !aiError && resumes.length > 0 ? (
          <Card hoverable={false} className="p-8 text-center flex flex-col items-center gap-3 border border-dashed border-white/[0.08]">
            <FiZap className="text-3xl text-dark-600" />
            <p className="text-sm text-dark-400">Upload a resume or click <strong className="text-white">Run AI ATS Scan</strong> to get your score.</p>
          </Card>
        ) : null}
      </div>
    </div>
  );
};

export default ResumeManagerView;
