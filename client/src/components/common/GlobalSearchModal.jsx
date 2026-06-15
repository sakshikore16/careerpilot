import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiSearch, FiX, FiCheckSquare, FiBriefcase, 
  FiCode, FiFolder, FiBookOpen, FiCornerDownLeft 
} from 'react-icons/fi';
import { searchAll } from '../../services/searchService';

const GlobalSearchModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const resultsContainerRef = useRef(null);

  // Toggle modal open/close on key combos or custom events
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleOpenEvent = () => {
      setIsOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-global-search', handleOpenEvent);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-global-search', handleOpenEvent);
    };
  }, []);

  // Handle input changes with debouncing
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const delayDebounceFn = setTimeout(async () => {
      const result = await searchAll(query);
      setLoading(false);
      if (result.success) {
        setResults(result.results);
        setSelectedIndex(0);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Keyboard navigation within results list
  const handleResultsKeyDown = (e) => {
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    }
  };

  const handleSelect = (item) => {
    setIsOpen(false);
    navigate(item.link);
  };

  // Icon selector based on result type
  const getResultIcon = (type) => {
    switch (type) {
      case 'Task': return <FiCheckSquare className="text-violet-400" />;
      case 'Application': return <FiBriefcase className="text-emerald-400" />;
      case 'DSA Problem': return <FiCode className="text-amber-400" />;
      case 'Project': return <FiFolder className="text-sky-400" />;
      case 'Interview Prep': return <FiBookOpen className="text-pink-400" />;
      default: return <FiSearch className="text-dark-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-start justify-center pt-[15vh]">
          {/* Backdrop Blur */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="relative w-full max-w-xl bg-dark-900 border border-white/[0.06] rounded-xl shadow-premium overflow-hidden mx-4"
          >
            {/* Search Input field */}
            <div className="flex items-center gap-3 px-4 border-b border-white/[0.04]">
              <FiSearch className="text-lg text-dark-500 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search tasks, applications, DSA problems, projects..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleResultsKeyDown}
                className="w-full h-12 bg-transparent text-xs text-white outline-none placeholder:text-dark-500"
              />
              {query && (
                <button 
                  onClick={() => setQuery('')}
                  className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded-md"
                >
                  <FiX className="text-sm" />
                </button>
              )}
            </div>

            {/* Results Section */}
            <div 
              ref={resultsContainerRef} 
              className="max-h-[350px] overflow-y-auto p-2 flex flex-col gap-1"
            >
              {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-xs text-dark-500 font-light">
                  <span className="w-4 h-4 border-2 border-dark-600 border-t-brand-500 rounded-full animate-spin" />
                  Searching workspace...
                </div>
              ) : results.length > 0 ? (
                results.map((item, idx) => (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-100 ${
                      idx === selectedIndex 
                        ? 'bg-brand-500/10 border-l-2 border-brand-500 pl-2 text-brand-400' 
                        : 'text-dark-300 hover:bg-dark-800/40 pl-3'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-1.5 rounded bg-dark-950 border border-white/[0.02] shrink-0`}>
                        {getResultIcon(item.type)}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-semibold text-white truncate">{item.title}</span>
                        <span className="text-[10px] text-dark-500 font-light truncate mt-0.5">{item.subtitle}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[9px] text-dark-500 uppercase tracking-widest shrink-0 font-medium">
                      <span>{item.type}</span>
                      {idx === selectedIndex && (
                        <FiCornerDownLeft className="text-xs text-brand-400" />
                      )}
                    </div>
                  </div>
                ))
              ) : query.trim().length >= 2 ? (
                <div className="py-12 text-center text-xs text-dark-500 font-light">
                  No matching files or logs found for <strong className="text-dark-300 font-medium">"{query}"</strong>
                </div>
              ) : (
                <div className="py-8 text-center flex flex-col items-center gap-2">
                  <p className="text-xs text-dark-500 font-light">
                    Type to trigger global workspace searches
                  </p>
                  <div className="flex items-center gap-1.5 text-[9px] text-dark-600 font-mono">
                    <kbd className="px-1.5 py-0.5 bg-dark-950 rounded border border-white/[0.04]">↑↓</kbd>
                    <span>navigate</span>
                    <kbd className="px-1.5 py-0.5 bg-dark-950 rounded border border-white/[0.04]">enter</kbd>
                    <span>select</span>
                    <kbd className="px-1.5 py-0.5 bg-dark-950 rounded border border-white/[0.04]">esc</kbd>
                    <span>close</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default GlobalSearchModal;
