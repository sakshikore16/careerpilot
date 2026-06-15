import React, { useState, useEffect } from 'react';
import { 
  FiBookOpen, FiPlus, FiSearch, FiSliders, FiClock, 
  FiTrash2, FiEdit3, FiStar, FiAlertCircle, FiChevronRight, FiChevronLeft, FiX 
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import PrepNoteModal from './PrepNoteModal';
import { fetchPrepNotes, deletePrepNote } from '../../services/prepNoteService';

// Simple Custom Markdown/Code Blocks formatter to avoid bundling heavy packages
const MarkdownFormatter = ({ text }) => {
  if (!text) return null;

  // Process text lines
  const lines = text.split('\n');
  return (
    <div className="flex flex-col gap-2.5 text-sm font-light text-dark-300 leading-relaxed font-sans">
      {lines.map((line, idx) => {
        // Headers ###
        if (line.startsWith('###')) {
          return (
            <h4 key={idx} className="text-sm font-semibold text-white mt-3 mb-1 border-b border-white/[0.03] pb-1 uppercase tracking-wider">
              {line.replace('###', '').trim()}
            </h4>
          );
        }
        // Headers ##
        if (line.startsWith('##')) {
          return (
            <h3 key={idx} className="text-base font-bold text-white mt-4 mb-1 border-b border-white/[0.04] pb-1">
              {line.replace('##', '').trim()}
            </h3>
          );
        }
        // Bullet points - or *
        if (line.startsWith('-') || line.startsWith('*')) {
          return (
            <div key={idx} className="flex gap-2.5 items-start pl-2">
              <span className="text-brand-500 mt-1.5 shrink-0 text-[10px]">•</span>
              <span>{line.substring(1).trim()}</span>
            </div>
          );
        }
        
        // Simple code tags formatting `code` -> <code>
        const parts = line.split('`');
        if (parts.length > 1) {
          return (
            <p key={idx}>
              {parts.map((part, pIdx) => {
                if (pIdx % 2 === 1) {
                  return (
                    <code key={pIdx} className="px-1.5 py-0.5 bg-dark-950 border border-white/[0.06] rounded text-xs font-mono text-brand-400 font-normal">
                      {part}
                    </code>
                  );
                }
                return part;
              })}
            </p>
          );
        }

        // Standard Paragraphs
        return line.trim() ? <p key={idx}>{line}</p> : <div key={idx} className="h-2" />;
      })}
    </div>
  );
};

const InterviewPrepView = () => {
  const [prepNotes, setPrepNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRound, setSelectedRound] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null); // Edit Mode
  const [activeDetailNote, setActiveDetailNote] = useState(null); // Details Popup

  const rounds = ['OA', 'Technical', 'System Design', 'HR'];
  const difficulties = ['Easy', 'Medium', 'Hard'];

  useEffect(() => {
    loadPrepNotes();
  }, [selectedRound, selectedDifficulty]);

  // Debounced search query
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadPrepNotes();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const loadPrepNotes = async () => {
    setLoading(true);
    setError('');

    const params = {};
    if (searchQuery.trim()) params.q = searchQuery;
    if (selectedRound) params.round = selectedRound;
    if (selectedDifficulty) params.difficulty = selectedDifficulty;

    const result = await fetchPrepNotes(params);
    setLoading(false);

    if (result.success) {
      setPrepNotes(result.prepNotes);
    } else {
      setError(result.message);
    }
  };

  const handleEditClick = (e, note) => {
    e.stopPropagation();
    setSelectedNote(note);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedNote(null);
    setModalOpen(true);
  };

  const handleDeleteClick = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this interview QA log?')) {
      const result = await deletePrepNote(id);
      if (result.success) {
        setPrepNotes(prepNotes.filter(n => n._id !== id));
        if (activeDetailNote?._id === id) {
          setActiveDetailNote(null);
        }
      }
    }
  };

  const handleModalSave = (savedNote, isEditMode) => {
    if (isEditMode) {
      setPrepNotes(prepNotes.map(n => n._id === savedNote._id ? savedNote : n));
      if (activeDetailNote?._id === savedNote._id) {
        setActiveDetailNote(savedNote);
      }
    } else {
      setPrepNotes([savedNote, ...prepNotes]);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white select-none">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FiBookOpen className="text-brand-500" /> Interview Preparation
          </h1>
          <p className="text-xs text-dark-500 font-light mt-0.5">Archive QAs, rounds, and self-assessments encountered during interviews.</p>
        </div>

        <Button size="sm" onClick={handleAddClick} icon={FiPlus}>
          Log Q&A Experience
        </Button>
      </div>

      {/* Toolbar / Filters */}
      <Card hoverable={false} className="p-4 flex flex-col md:flex-row gap-4 justify-between items-center border border-white/[0.03] bg-dark-900/60 backdrop-blur-md">
        
        {/* Search Field */}
        <div className="relative w-full md:max-w-xs">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500 text-sm" />
          <input
            type="text"
            placeholder="Search company or questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-brand-500 transition-all duration-200"
          />
        </div>

        {/* Filters options */}
        <div className="w-full flex flex-col sm:flex-row gap-3 items-center justify-end">
          {/* Round Selector */}
          <select
            value={selectedRound}
            onChange={(e) => setSelectedRound(e.target.value)}
            className="w-full sm:w-auto bg-dark-950 border border-white/[0.08] text-dark-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brand-500"
          >
            <option value="">All Rounds</option>
            {rounds.map((r, idx) => (
              <option key={idx} value={r}>{r}</option>
            ))}
          </select>

          {/* Difficulty Dropdown */}
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="w-full sm:w-auto bg-dark-950 border border-white/[0.08] text-dark-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brand-500"
          >
            <option value="">All Difficulties</option>
            {difficulties.map((d, idx) => (
              <option key={idx} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Main Grid List */}
      {loading ? (
        <div className="py-20 flex justify-center"><Loader /></div>
      ) : error ? (
        <div className="py-12 text-center text-red-400 flex flex-col items-center gap-2">
          <FiAlertCircle className="text-3xl" />
          <span>{error}</span>
        </div>
      ) : prepNotes.length === 0 ? (
        <Card hoverable={false} className="py-20 border border-dashed border-white/[0.08] bg-transparent flex flex-col items-center gap-3">
          <FiBookOpen className="text-4xl text-dark-600" />
          <div className="flex flex-col items-center gap-1">
            <span className="text-sm font-semibold text-white">No interview preparation logs found</span>
            <span className="text-xs text-dark-500 font-light">Log questions from mock sessions or real drives.</span>
          </div>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {prepNotes.map((note) => (
            <Card 
              key={note._id} 
              hoverable={true} 
              onClick={() => setActiveDetailNote(note)}
              className="flex flex-col justify-between border border-white/[0.03] gap-5 bg-dark-900/40 min-h-[260px]"
            >
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col gap-1">
                    <h3 className="text-sm font-semibold text-white truncate">{note.companyName}</h3>
                    <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider mt-0.5">
                      {note.round} Round
                    </span>
                  </div>

                  {/* Difficulty Badge */}
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    note.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' :
                    note.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/15' :
                    'bg-red-500/10 text-red-400 border border-red-500/15'
                  }`}>
                    {note.difficulty}
                  </span>
                </div>

                {/* Stars Display */}
                <div className="flex items-center gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <FiStar 
                      key={s} 
                      className={`text-xs ${s <= note.rating ? 'fill-brand-500 text-brand-500' : 'text-dark-600'}`} 
                    />
                  ))}
                </div>

                {/* Question Summary clamped */}
                <p className="text-xs text-dark-400 font-light line-clamp-3 leading-relaxed mt-1 whitespace-pre-line">
                  {note.questions}
                </p>
              </div>

              {/* Lower Section */}
              <div className="flex flex-col gap-4 border-t border-white/[0.04] pt-4 mt-2">
                {/* Tags List */}
                {note.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {note.tags.map((t, idx) => (
                      <span key={idx} className="text-[10px] text-dark-500 bg-white/[0.02] px-2 py-0.5 rounded-full">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex justify-between items-center gap-4">
                  <span className="text-[10px] text-dark-500 font-light flex items-center gap-1">
                    <FiClock /> {formatDate(note.createdAt)}
                  </span>

                  {/* Action Modifiers */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleEditClick(e, note)}
                      className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded border border-white/[0.04] transition-colors"
                      title="Edit Log"
                    >
                      <FiEdit3 className="text-xs" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteClick(e, note._id)}
                      className="p-1 hover:bg-red-500/10 text-dark-400 hover:text-red-400 rounded border border-white/[0.04] transition-colors"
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

      {/* Prep Note Create/Edit Modal */}
      <PrepNoteModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        note={selectedNote}
        onSaveSuccess={handleModalSave}
      />

      {/* Detail Overlay Viewport */}
      <AnimatePresence>
        {activeDetailNote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveDetailNote(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Content panel */}
            <motion.div
              initial={{ y: 20, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 20, scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-[600px] bg-dark-900 border border-white/[0.06] rounded-xl shadow-premium relative z-10 flex flex-col max-h-[85vh]"
            >
              {/* Header */}
              <div className="flex items-start justify-between px-6 py-4 border-b border-white/[0.04] shrink-0">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    {activeDetailNote.companyName}
                  </h3>
                  <span className="text-[10px] text-brand-400 font-bold uppercase tracking-wider mt-0.5 inline-block">
                    {activeDetailNote.round} Round
                  </span>
                </div>
                
                <button
                  onClick={() => setActiveDetailNote(null)}
                  className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded-lg transition-colors focus:outline-none"
                >
                  <FiX className="text-lg" />
                </button>
              </div>

              {/* Scrollable details contents */}
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                
                {/* Meta details strip */}
                <div className="flex flex-wrap items-center gap-6 text-xs text-dark-400 border-b border-white/[0.03] pb-4 shrink-0">
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-bold text-dark-500 uppercase tracking-wider">Difficulty</span>
                    <span className={`font-semibold px-2 py-0.5 rounded text-[10px] w-fit ${
                      activeDetailNote.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400' :
                      activeDetailNote.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {activeDetailNote.difficulty}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-bold text-dark-500 uppercase tracking-wider">Self Assessment</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <FiStar 
                          key={s} 
                          className={`text-xs ${s <= activeDetailNote.rating ? 'fill-brand-500 text-brand-500' : 'text-dark-600'}`} 
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-bold text-dark-500 uppercase tracking-wider">Logged Date</span>
                    <span className="font-light text-xs">{formatDate(activeDetailNote.createdAt)}</span>
                  </div>
                </div>

                {/* Questions Section */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-dark-500 uppercase tracking-wider">Questions Encountered</span>
                  <div className="bg-dark-950 border border-white/[0.04] p-4 rounded-xl">
                    <MarkdownFormatter text={activeDetailNote.questions} />
                  </div>
                </div>

                {/* Answers Section */}
                {activeDetailNote.answers && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-dark-500 uppercase tracking-wider">Solutions & Notes</span>
                    <div className="bg-dark-950 border border-white/[0.04] p-4 rounded-xl">
                      <MarkdownFormatter text={activeDetailNote.answers} />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default InterviewPrepView;
