import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiCpu, FiBriefcase, FiAward, FiPlay, FiArrowRight, 
  FiClock, FiCheckCircle, FiChevronLeft, FiStar, 
  FiMessageSquare, FiTrendingUp, FiAlertCircle 
} from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import InputField from '../../components/common/InputField';
import Loader from '../../components/common/Loader';
import { 
  generateInterview, 
  submitInterview, 
  getInterviewHistory 
} from '../../services/aiService';

const AIMockInterviewView = () => {
  // Navigation states: 'setup' | 'interview' | 'evaluation'
  const [screen, setScreen] = useState('setup');
  
  // Setup form states
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [setupError, setSetupError] = useState('');
  const [submitError, setSubmitError] = useState('');

  // Active interview states
  const [interviewId, setInterviewId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [answers, setAnswers] = useState([]); // [{ questionText, questionType, userAnswer }]
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Timer states
  const [seconds, setSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // Evaluation states
  const [evaluation, setEvaluation] = useState(null);

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, []);

  // Timer effect
  useEffect(() => {
    let interval = null;
    if (timerActive) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    const result = await getInterviewHistory();
    setLoadingHistory(false);
    if (result.success) {
      setHistory(result.history);
    }
  };

  const handleStartInterview = async (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;

    setLoadingQuestions(true);
    setSetupError('');
    const result = await generateInterview(company, role, difficulty);
    setLoadingQuestions(false);

    if (result.success) {
      setInterviewId(result.interviewId);
      setQuestions(result.questions);
      setCurrentIndex(0);
      setAnswers([]);
      setCurrentAnswer('');
      setSeconds(0);
      setTimerActive(true);
      setScreen('interview');
    } else {
      setSetupError(result.message || 'Failed to generate interview questions. Check your Gemini API quota and try again.');
    }
  };

  const handleNextQuestion = () => {
    // Save current answer
    const updatedAnswers = [
      ...answers,
      {
        questionText: questions[currentIndex].questionText,
        questionType: questions[currentIndex].questionType,
        userAnswer: currentAnswer.trim() || 'No answer provided.'
      }
    ];
    setAnswers(updatedAnswers);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCurrentAnswer('');
    } else {
      // Evaluate interview
      submitInterviewSession(updatedAnswers);
    }
  };

  const submitInterviewSession = async (finalAnswers) => {
    setTimerActive(false);
    setSubmitting(true);
    setSubmitError('');
    const result = await submitInterview(interviewId, finalAnswers);
    setSubmitting(false);

    if (result.success) {
      setEvaluation(result.evaluation);
      setScreen('evaluation');
      loadHistory();
    } else {
      setSubmitError(result.message || 'Failed to submit responses for evaluation.');
      setScreen('interview');
    }
  };

  const handleViewPastReport = (pastSession) => {
    setEvaluation(pastSession);
    setScreen('evaluation');
  };

  const formatTime = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white">
      
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <FiCpu className="text-brand-500" /> AI Mock Interview Board
        </h1>
        <p className="text-xs text-dark-500 font-light mt-0.5">
          Evaluate your verbal readiness, technical reasoning, and soft skills in simulated live interview grids.
        </p>
      </div>

      <AnimatePresence mode="wait">
        
        {/* SETUP SCREEN */}
        {screen === 'setup' && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Start Session Config Form */}
            <div className="lg:col-span-1">
              <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-5">
                <div className="flex flex-col">
                  <h2 className="text-sm font-semibold text-white">Start New Interview</h2>
                  <p className="text-[11px] text-dark-500 mt-0.5">Define your parameters to create custom, AI-driven queries.</p>
                </div>

                <form onSubmit={handleStartInterview} className="flex flex-col gap-4">
                  <InputField
                    label="Target Company"
                    placeholder="e.g. Google, McKinsey, Stripe"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    required
                  />

                  <InputField
                    label="Job Role Title"
                    placeholder="e.g. Frontend Engineer, Product Manager"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    required
                  />

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-dark-400 uppercase tracking-wider">Difficulty Level</label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full bg-dark-950 border border-white/[0.06] hover:border-white/[0.1] text-xs text-white rounded-lg px-3 py-2.5 outline-none focus:border-brand-500 transition-colors"
                    >
                      <option value="Easy">Easy (Foundation Check)</option>
                      <option value="Medium">Medium (Standard Prep)</option>
                      <option value="Hard">Hard (FAANG / Top-Tier Standard)</option>
                    </select>
                  </div>

                  <Button
                    type="submit"
                    className="w-full mt-2"
                    disabled={loadingQuestions || !company.trim() || !role.trim()}
                    icon={FiPlay}
                  >
                    {loadingQuestions ? 'Generating Questions...' : 'Begin Session'}
                  </Button>

                  {setupError && (
                    <div className="flex gap-2 p-3 bg-red-500/5 border border-red-500/10 rounded-lg text-[11px] text-red-400 leading-normal">
                      <FiAlertCircle className="shrink-0 mt-0.5" />
                      <span>{setupError}</span>
                    </div>
                  )}
                </form>
              </Card>
            </div>

            {/* Past Sessions Logs History */}
            <div className="lg:col-span-2">
              <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-4 h-full min-h-[400px]">
                <div className="flex flex-col">
                  <h2 className="text-sm font-semibold text-white">Interview Performance Logs</h2>
                  <p className="text-[11px] text-dark-500 mt-0.5">Review scores, ratings, and feedback from past evaluations.</p>
                </div>

                {loadingHistory ? (
                  <div className="flex-1 flex items-center justify-center">
                    <Loader />
                  </div>
                ) : history.length > 0 ? (
                  <div className="flex-1 overflow-y-auto max-h-[350px] flex flex-col gap-3 pr-1">
                    {history.map((session) => (
                      <div 
                        key={session._id} 
                        className="flex items-center justify-between p-4 bg-dark-950 border border-white/[0.03] hover:border-white/[0.08] rounded-xl transition-all duration-150"
                      >
                        <div className="flex flex-col gap-1 min-w-0">
                          <span className="text-xs font-semibold text-white truncate">
                            {session.role} at {session.company}
                          </span>
                          <div className="flex items-center gap-2 text-[10px] text-dark-500 font-light">
                            <span className="bg-dark-800 px-1.5 py-0.5 rounded text-dark-300 font-medium">
                              {session.difficulty}
                            </span>
                            <span>•</span>
                            <span>{new Date(session.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex flex-col items-end shrink-0">
                            <span className={`text-xs font-bold ${
                              session.score >= 80 ? 'text-emerald-400' : session.score >= 60 ? 'text-amber-400' : 'text-red-400'
                            }`}>
                              {session.score}%
                            </span>
                            <span className="text-[9px] text-dark-500 uppercase tracking-widest font-semibold mt-0.5">Score</span>
                          </div>
                          
                          <button
                            onClick={() => handleViewPastReport(session)}
                            className="text-[10px] font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 focus:outline-none"
                          >
                            Report <FiArrowRight className="text-xs" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
                    <FiMessageSquare className="text-3xl text-dark-700" />
                    <p className="text-xs text-dark-500 max-w-xs leading-relaxed">
                      No interviews taken yet. Generate your first session above to test your skills!
                    </p>
                  </div>
                )}
              </Card>
            </div>
          </motion.div>
        )}

        {/* ACTIVE CONVERSATIONAL INTERVIEW SCREEN */}
        {screen === 'interview' && questions.length > 0 && (
          <motion.div
            key="interview"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl mx-auto w-full"
          >
            <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-6">
              
              {/* Status Header */}
              <div className="flex items-center justify-between border-b border-white/[0.04] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full border border-brand-500/20">
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <span className="text-[10px] font-semibold text-dark-400 bg-dark-800 px-2 py-0.5 rounded">
                    {questions[currentIndex].questionType}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-dark-400 font-mono">
                  <FiClock /> {formatTime(seconds)}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-dark-950 h-1 rounded-full overflow-hidden">
                <div 
                  className="bg-brand-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>

              {/* Question Text Panel */}
              <div className="p-5 bg-dark-950 border border-white/[0.03] rounded-xl flex flex-col gap-1.5">
                <span className="text-[9px] font-bold text-dark-500 uppercase tracking-widest">Active Question</span>
                <p className="text-sm font-semibold text-white leading-relaxed">
                  {questions[currentIndex].questionText}
                </p>
              </div>

              {/* Answer Input Block */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-dark-400 uppercase tracking-wider">Your Answer</label>
                {submitError && (
                  <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-lg text-[11px] text-red-400">
                    {submitError}
                  </div>
                )}
                <textarea
                  rows={8}
                  placeholder="Type your structured answer here. To score well:
- Technical: Explain code, trade-offs, and design complexity.
- Behavioral: Use the STAR format (Situation, Task, Action, Result) with specific impact metrics."
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  className="w-full bg-dark-950 border border-white/[0.06] rounded-xl p-4 text-xs text-white outline-none focus:border-brand-500 transition-colors leading-relaxed placeholder:text-dark-600"
                />
                <div className="flex justify-end text-[10px] text-dark-500 font-light">
                  {currentAnswer.trim().split(/\s+/).filter(Boolean).length} words
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between mt-2 pt-4 border-t border-white/[0.04]">
                <span className="text-[10px] text-dark-500 font-light italic">
                  *Answers are evaluated by Gemini using role guidelines.
                </span>

                <Button
                  size="sm"
                  onClick={handleNextQuestion}
                  disabled={submitting}
                  icon={FiArrowRight}
                >
                  {currentIndex === questions.length - 1 ? 'Submit Interview' : 'Next Question'}
                </Button>
              </div>
            </Card>
          </motion.div>
        )}

        {/* SUBMISSION LOADING VIEW */}
        {submitting && (
          <motion.div
            key="submitting"
            className="max-w-md mx-auto text-center flex flex-col items-center justify-center py-20 gap-4"
          >
            <Loader />
            <div>
              <p className="text-sm font-semibold text-white">Analyzing Interview Answers...</p>
              <p className="text-xs text-dark-500 font-light mt-1 animate-pulse">
                Gemini is grading your technical clarity, formatting logic, and grammar. This takes 5-10 seconds.
              </p>
            </div>
          </motion.div>
        )}

        {/* EVALUATION REPORT SCREEN */}
        {screen === 'evaluation' && evaluation && (
          <motion.div
            key="evaluation"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-6"
          >
            {/* Back Button / Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setScreen('setup')}
                className="text-xs font-semibold text-dark-400 hover:text-white flex items-center gap-1.5 focus:outline-none"
              >
                <FiChevronLeft className="text-base" /> Back to Panel
              </button>

              <Button size="xs" onClick={() => setScreen('setup')}>
                Take Another Interview
              </Button>
            </div>

            {/* Score Summary Block */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Score Gauge Widget */}
              <Card hoverable={false} className="p-6 bg-dark-900 border border-white/[0.03] flex flex-col items-center justify-center text-center gap-3">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest">Aggregate Rating</span>
                <div className="w-28 h-28 relative flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" className="stroke-dark-800" strokeWidth="8" fill="transparent" />
                    <circle 
                      cx="50" cy="50" r="42" 
                      className={evaluation.score >= 80 ? 'stroke-emerald-500' : evaluation.score >= 60 ? 'stroke-amber-500' : 'stroke-red-500'}
                      strokeWidth="8" 
                      fill="transparent" 
                      strokeDasharray="263.89"
                      strokeDashoffset={263.89 - (263.89 * evaluation.score) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-2xl font-extrabold text-white">{evaluation.score}%</span>
                    <span className="text-[8px] text-dark-500 uppercase tracking-wider font-semibold">Overall</span>
                  </div>
                </div>
                
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                  evaluation.score >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : evaluation.score >= 60 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                }`}>
                  {evaluation.score >= 80 ? 'Placement Ready' : evaluation.score >= 60 ? 'Good Potential' : 'Needs Practice'}
                </span>
              </Card>

              {/* General Feedback Summary */}
              <Card hoverable={false} className="md:col-span-2 p-6 bg-dark-900 border border-white/[0.03] flex flex-col gap-3 justify-center">
                <span className="text-[10px] font-bold text-dark-500 uppercase tracking-widest flex items-center gap-1.5">
                  <FiTrendingUp className="text-brand-400" /> Executive AI Feedback
                </span>
                <p className="text-xs text-dark-300 font-light leading-relaxed whitespace-pre-line">
                  {evaluation.overallFeedback}
                </p>
                <div className="flex gap-4 mt-2 pt-3 border-t border-white/[0.03] text-[10px] text-dark-500 font-light">
                  <span>Target: <strong className="text-white">{evaluation.company}</strong></span>
                  <span>•</span>
                  <span>Role: <strong className="text-white">{evaluation.role}</strong></span>
                  <span>•</span>
                  <span>Difficulty: <strong className="text-white">{evaluation.difficulty}</strong></span>
                </div>
              </Card>
            </div>

            {/* Questions breakdown details */}
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-white">Itemized Answers Grading</h3>
              
              {evaluation.questions?.map((item, idx) => (
                <div 
                  key={idx} 
                  className="bg-dark-900 border border-white/[0.03] rounded-xl overflow-hidden"
                >
                  {/* Header Row */}
                  <div className="p-4 bg-dark-900/50 border-b border-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-dark-800 text-[10px] text-white flex items-center justify-center font-bold">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-semibold text-white truncate max-w-md">
                        {item.questionText}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[9px] text-dark-400 bg-dark-950 px-2 py-0.5 rounded font-mono">
                        {item.questionType}
                      </span>

                      {/* Stars component */}
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FiStar 
                            key={star} 
                            className={`text-xs ${
                              star <= item.rating ? 'fill-amber-400 text-amber-400' : 'text-dark-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Body details */}
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* User response block */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] font-bold text-dark-500 uppercase tracking-widest">Your Answer</span>
                      <div className="p-3 bg-dark-950 border border-white/[0.02] rounded-lg text-xs text-dark-300 leading-relaxed font-light italic">
                        "{item.userAnswer}"
                      </div>
                    </div>

                    {/* AI Feedback critique */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[9px] font-bold text-brand-400 uppercase tracking-widest flex items-center gap-1">
                        <FiAlertCircle /> AI Assessment
                      </span>
                      <div className="p-3 bg-dark-950 border border-white/[0.02] rounded-lg text-xs text-dark-300 leading-relaxed font-light">
                        {item.feedback}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIMockInterviewView;
