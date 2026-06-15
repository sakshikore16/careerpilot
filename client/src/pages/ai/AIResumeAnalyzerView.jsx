import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FiFileText, FiAward, FiTrendingUp, FiCheckCircle, 
  FiAlertCircle, FiCopy, FiRefreshCw, FiInfo 
} from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { analyzeResume } from '../../services/aiService';

const AIResumeAnalyzerView = () => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [resumeUsed, setResumeUsed] = useState(null);
  const [error, setError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);

  const triggerScan = async () => {
    setLoading(true);
    setError('');
    const result = await analyzeResume();
    setLoading(false);
    
    if (result.success) {
      setAnalysis(result.analysis);
      setResumeUsed(result.resumeUsed);
    } else {
      setError(result.message);
    }
  };

  // Run on mount to see if we already can fetch an analysis or wait for user click
  useEffect(() => {
    triggerScan();
  }, []);

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Score circular progress helper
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

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FiFileText className="text-brand-500" /> AI Resume & Profile Analyzer
          </h1>
          <p className="text-xs text-dark-500 font-light mt-0.5">
            Gemini-powered ATS analysis of your profile and uploaded primary resume PDF.
          </p>
        </div>

        <Button 
          size="sm" 
          onClick={triggerScan} 
          disabled={loading}
          icon={FiRefreshCw}
        >
          {loading ? 'Scanning...' : 'Re-scan Profile'}
        </Button>
      </div>

      {/* Profile Notice Banner */}
      <div className="flex gap-3 p-4 bg-dark-900 border border-white/[0.03] rounded-xl text-dark-400 text-xs leading-relaxed">
        <FiInfo className="text-brand-400 text-lg shrink-0 mt-0.5" />
        <div>
          {resumeUsed ? (
            <>
              <span className="font-semibold text-white">Analyzing: </span>
              {resumeUsed.name} ({resumeUsed.resumeType})
              {resumeUsed.hasText ? ' — PDF text extracted successfully.' : ' — Could not extract PDF text; using profile data.'}
            </>
          ) : (
            <>
              <span className="font-semibold text-white">No resume uploaded yet. </span>
              Upload a PDF in the <a href="/dashboard/resumes" className="text-brand-400 hover:underline">Resume Manager</a> and set it as primary for full AI analysis.
            </>
          )}
          {' '}Also keep your <a href="/dashboard/profile" className="text-brand-400 hover:underline">profile</a> updated with skills and bio.
        </div>
      </div>

      {loading ? (
        <div className="h-96 flex flex-col items-center justify-center gap-4 bg-dark-900/50 border border-white/[0.02] rounded-2xl">
          <Loader />
          <p className="text-xs text-dark-400 animate-pulse font-light">Analyzing profile details & mapping guidelines...</p>
        </div>
      ) : error ? (
        <div className="h-64 flex flex-col items-center justify-center gap-3 bg-red-500/5 border border-red-500/10 rounded-2xl p-6 text-center">
          <FiAlertCircle className="text-3xl text-red-500" />
          <p className="text-sm font-medium text-white">{error}</p>
          <Button size="xs" onClick={triggerScan}>Try Again</Button>
        </div>
      ) : analysis ? (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Left Column: ATS Score Gauge */}
          <div className="flex flex-col gap-6">
            <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col items-center text-center gap-4">
              <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest">Profile ATS Score</span>
              
              {/* Animated Circle */}
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track */}
                  <circle 
                    cx="50" cy="50" r="42" 
                    className="stroke-dark-800" 
                    strokeWidth="8" 
                    fill="transparent" 
                  />
                  {/* Foreground Circle */}
                  <motion.circle 
                    cx="50" cy="50" r="42" 
                    className={getScoreColor(analysis.score)}
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray="263.89"
                    initial={{ strokeDashoffset: 263.89 }}
                    animate={{ strokeDashoffset: 263.89 - (263.89 * analysis.score) / 100 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-white">{analysis.score}</span>
                  <span className="text-[9px] text-dark-500 font-bold uppercase tracking-wider">Rating</span>
                </div>
              </div>

              {/* Status Badge */}
              <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getScoreBg(analysis.score)}`}>
                {analysis.score >= 80 ? 'Excellent Profile' : analysis.score >= 60 ? 'Needs Tweaking' : 'Critical Issues'}
              </div>

              <p className="text-[11px] text-dark-400 font-light max-w-[200px] leading-relaxed">
                Aim for a score above 85 to pass standard automated placement filters.
              </p>
            </Card>

            {/* Recommended Skills */}
            <Card hoverable={false} className="p-5 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
              <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                <FiAward className="text-brand-400" /> Recommended Skills
              </span>
              <div className="flex flex-wrap gap-2">
                {analysis.recommendedSkills?.map((skill, index) => (
                  <span 
                    key={index}
                    className="text-[10px] px-2.5 py-1 font-medium bg-dark-800 text-dark-200 border border-white/[0.03] rounded-md"
                  >
                    {skill}
                  </span>
                ))}
                {(!analysis.recommendedSkills || analysis.recommendedSkills.length === 0) && (
                  <span className="text-xs text-dark-500 italic">No skills suggested.</span>
                )}
              </div>
            </Card>

            {/* ATS Suggestion Tips */}
            <Card hoverable={false} className="p-5 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
              <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                <FiCheckCircle className="text-brand-400" /> Structural Tips
              </span>
              <ul className="flex flex-col gap-3">
                {analysis.atsSuggestions?.map((tip, index) => (
                  <li key={index} className="flex gap-2.5 items-start text-xs text-dark-400 font-light leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 mt-1.5" />
                    <span>{tip}</span>
                  </li>
                ))}
                {(!analysis.atsSuggestions || analysis.atsSuggestions.length === 0) && (
                  <li className="text-xs text-dark-500 italic">No tips available.</li>
                )}
              </ul>
            </Card>
          </div>

          {/* Right Column (Span 2): Summary & Bullet point details */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Executive Summary */}
            <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-3">
              <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                <FiTrendingUp className="text-brand-400" /> Professional Summary Evaluation
              </span>
              <p className="text-xs text-dark-300 font-light leading-relaxed whitespace-pre-line">
                {analysis.summary}
              </p>
            </Card>

            {/* Bullet point comparisons */}
            <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest">
                  Bullet Point Optimizations
                </span>
                <span className="text-[10px] text-dark-500 mt-0.5">
                  Replace weak action items in your resume with metrics-driven AI proposals:
                </span>
              </div>

              <div className="flex flex-col gap-4 mt-2">
                {analysis.weakBulletPoints?.map((bp, index) => (
                  <div 
                    key={index} 
                    className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-dark-950 border border-white/[0.03] rounded-xl"
                  >
                    {/* Weak item */}
                    <div className="flex flex-col gap-2">
                      <span className="text-[9px] font-bold text-red-400 uppercase tracking-wider flex items-center gap-1">
                        <FiAlertCircle /> Original
                      </span>
                      <p className="text-xs text-dark-400 font-light leading-relaxed italic bg-red-500/[0.01] border-l-2 border-red-500/30 pl-3 py-1.5">
                        "{bp.original}"
                      </p>
                    </div>

                    {/* Improved item */}
                    <div className="flex flex-col gap-2 justify-between">
                      <div>
                        <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                          <FiCheckCircle /> AI Improvement
                        </span>
                        <p className="text-xs text-white font-medium leading-relaxed bg-emerald-500/[0.01] border-l-2 border-emerald-500/30 pl-3 py-1.5">
                          "{bp.improvement}"
                        </p>
                      </div>

                      <div className="flex justify-end mt-2 pt-2 border-t border-white/[0.02]">
                        <button
                          onClick={() => handleCopy(bp.improvement, index)}
                          className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-medium text-dark-400 hover:text-white bg-dark-800 hover:bg-dark-750 border border-white/[0.04] rounded-md transition-colors"
                        >
                          <FiCopy />
                          {copiedIndex === index ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {(!analysis.weakBulletPoints || analysis.weakBulletPoints.length === 0) && (
                  <p className="text-xs text-dark-500 italic py-4 text-center">
                    Your descriptions look optimized and action-oriented! No improvements needed.
                  </p>
                )}
              </div>
            </Card>
          </div>
        </motion.div>
      ) : (
        <Card hoverable={false} className="p-8 bg-dark-900 border border-white/[0.03] text-center flex flex-col items-center gap-4">
          <FiFileText className="text-4xl text-dark-600" />
          <div>
            <h2 className="text-sm font-semibold text-white">No Analysis Logged Yet</h2>
            <p className="text-xs text-dark-500 mt-1 max-w-md mx-auto">
              Scan your profile descriptions and technical tags using Gemini's parser to assess your readiness score.
            </p>
          </div>
          <Button size="sm" onClick={triggerScan}>Run First Scan</Button>
        </Card>
      )}
    </div>
  );
};

export default AIResumeAnalyzerView;
