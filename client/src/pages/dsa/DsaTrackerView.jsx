import React, { useState, useEffect } from 'react';
import { 
  FiCode, FiPlus, FiSearch, FiSliders, FiCalendar, FiClock, 
  FiTrash2, FiEdit3, FiActivity, FiTrendingUp, FiAlertCircle 
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import DsaProblemModal from './DsaProblemModal';
import { fetchDsaProblems, fetchDsaStats, deleteDsaProblem } from '../../services/dsaService';
import { Line, Doughnut } from 'react-chartjs-2';

const DsaTrackerView = () => {
  const [problems, setProblems] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState('');

  // Controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState(null);

  const platforms = ['LeetCode', 'HackerRank', 'GeeksforGeeks', 'Codeforces', 'Custom'];
  const difficulties = ['Easy', 'Medium', 'Hard'];

  useEffect(() => {
    loadProblems();
    loadStats();
  }, [selectedDifficulty, selectedPlatform]);

  // Debounced search query
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadProblems();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const loadProblems = async () => {
    setLoading(true);
    setError('');

    const params = {};
    if (searchQuery.trim()) params.q = searchQuery;
    if (selectedDifficulty) params.difficulty = selectedDifficulty;
    if (selectedPlatform) params.platform = selectedPlatform;

    const result = await fetchDsaProblems(params);
    setLoading(false);

    if (result.success) {
      setProblems(result.problems);
    } else {
      setError(result.message);
    }
  };

  const loadStats = async () => {
    setStatsLoading(true);
    const result = await fetchDsaStats();
    setStatsLoading(false);
    if (result.success) {
      setStats(result.stats);
    }
  };

  const handleEditClick = (problem) => {
    setSelectedProblem(problem);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedProblem(null);
    setModalOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this problem log?')) {
      const result = await deleteDsaProblem(id);
      if (result.success) {
        setProblems(problems.filter(p => p._id !== id));
        loadStats(); // Re-sync stats
      }
    }
  };

  const handleModalSave = (savedProblem, isEditMode) => {
    if (isEditMode) {
      setProblems(problems.map(p => p._id === savedProblem._id ? savedProblem : p));
    } else {
      setProblems([savedProblem, ...problems]);
    }
    loadStats(); // Re-sync stats
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // 1. Solved Last 7 Days (Line Chart Config)
  const lineChartData = {
    labels: stats?.dateLabels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Problems Solved',
      data: stats?.solvedLast7Days || [0, 0, 0, 0, 0, 0, 0],
      borderColor: '#8b5cf6', // brand-500
      backgroundColor: 'rgba(139, 92, 246, 0.08)',
      fill: true,
      tension: 0.35,
      borderWidth: 2.5,
      pointBackgroundColor: '#8b5cf6',
      pointBorderColor: '#8b5cf6',
      pointRadius: 3,
      pointHoverRadius: 5
    }]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#fff',
        bodyColor: '#a1a1aa',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.01)' },
        ticks: { color: '#71717a', font: { size: 10, family: 'Inter' } }
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.03)' },
        ticks: { color: '#71717a', font: { size: 10 }, stepSize: 1 }
      }
    }
  };

  // 2. Topic Distributions (Doughnut Chart Config)
  const topicLabels = stats?.topicCounts ? Object.keys(stats.topicCounts) : [];
  const topicValues = stats?.topicCounts ? Object.values(stats.topicCounts) : [];
  
  const doughnutChartData = {
    labels: topicLabels.length > 0 ? topicLabels : ['No data'],
    datasets: [{
      data: topicValues.length > 0 ? topicValues : [1],
      backgroundColor: [
        '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', 
        '#ec4899', '#3f3f46', '#06b6d4', '#84cc16'
      ],
      borderWidth: 0,
      hoverOffset: 6
    }]
  };

  const doughnutChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#a1a1aa',
          font: { size: 11, family: 'Inter' },
          boxWidth: 8,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#fff',
        bodyColor: '#a1a1aa',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
      }
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white">
      
      {/* Header & Quick stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FiCode className="text-brand-500" /> DSA Tracker
          </h1>
          <p className="text-xs text-dark-500 font-light mt-0.5">Track your data structures and algorithms preparation metrics.</p>
        </div>

        <Button size="sm" onClick={handleAddClick} icon={FiPlus}>
          Log Solved Problem
        </Button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Total Solved</span>
            <span className="text-xl font-bold text-white mt-1">
              {statsLoading ? '...' : stats?.totalSolved || 0}
            </span>
          </div>
          <FiCode className="text-xl text-dark-500" />
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Solving Streak</span>
            <span className="text-xl font-bold text-orange-400 mt-1">
              {statsLoading ? '...' : `${stats?.streak || 0} Days`}
            </span>
          </div>
          <FiActivity className="text-xl text-orange-400 animate-pulse" />
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Medium / Hard</span>
            <span className="text-xl font-bold text-violet-400 mt-1">
              {statsLoading ? '...' : `${(stats?.difficultyCounts?.Medium || 0) + (stats?.difficultyCounts?.Hard || 0)}`}
            </span>
          </div>
          <span className="text-[10px] text-dark-400 font-light mt-1">Target 70%</span>
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Platforms Logged</span>
            <span className="text-xl font-bold text-emerald-400 mt-1">
              {statsLoading ? '...' : Object.keys(stats?.platformCounts || {}).length}
            </span>
          </div>
          <FiTrendingUp className="text-xl text-emerald-400" />
        </Card>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left: Progression Line Chart */}
        <Card hoverable={false} className="md:col-span-2 flex flex-col gap-4 min-h-[260px] border border-white/[0.03]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-dark-400">Progression (Last 7 Days)</h3>
          <div className="flex-1 relative min-h-[190px]">
            {statsLoading ? (
              <div className="absolute inset-0 flex items-center justify-center"><Loader /></div>
            ) : (
              <Line data={lineChartData} options={lineChartOptions} />
            )}
          </div>
        </Card>

        {/* Right: Topic distributions Doughnut */}
        <Card hoverable={false} className="flex flex-col gap-4 min-h-[260px] border border-white/[0.03]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-dark-400">Topic-wise Distribution</h3>
          <div className="flex-1 relative min-h-[190px] flex items-center justify-center">
            {statsLoading ? (
              <Loader />
            ) : topicLabels.length === 0 ? (
              <span className="text-xs text-dark-500 italic">No topic details logged.</span>
            ) : (
              <Doughnut data={doughnutChartData} options={doughnutChartOptions} />
            )}
          </div>
        </Card>
      </div>

      {/* Toolbar / Filters */}
      <Card hoverable={false} className="p-4 flex flex-col md:flex-row gap-4 justify-between items-center border border-white/[0.03] bg-dark-900/60 backdrop-blur-md">
        
        {/* Search Field */}
        <div className="relative w-full md:max-w-xs">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500 text-sm" />
          <input
            type="text"
            placeholder="Search problems..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-brand-500 transition-all duration-200"
          />
        </div>

        {/* Filters options */}
        <div className="w-full flex flex-col sm:flex-row gap-3 items-center justify-end">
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

          {/* Platform selection */}
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
            className="w-full sm:w-auto bg-dark-950 border border-white/[0.08] text-dark-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brand-500"
          >
            <option value="">All Platforms</option>
            {platforms.map((plat, idx) => (
              <option key={idx} value={plat}>{plat}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Main Problems Table */}
      {loading ? (
        <div className="py-20 flex justify-center"><Loader /></div>
      ) : error ? (
        <div className="py-12 text-center text-red-400 flex flex-col items-center gap-2">
          <FiAlertCircle className="text-3xl" />
          <span>{error}</span>
        </div>
      ) : problems.length === 0 ? (
        <Card hoverable={false} className="py-16 border border-dashed border-white/[0.08] bg-transparent flex flex-col items-center gap-3">
          <FiCode className="text-4xl text-dark-600" />
          <div className="flex flex-col items-center gap-1">
            <span className="text-sm font-semibold text-white">No solved problems tracked</span>
            <span className="text-xs text-dark-500 font-light">Log your solved problems to start streaks visualization.</span>
          </div>
        </Card>
      ) : (
        <Card hoverable={false} className="p-0 border border-white/[0.04] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-dark-900 border-b border-white/[0.04] text-[10px] font-bold uppercase tracking-wider text-dark-500">
                <th className="px-6 py-4">Problem Name</th>
                <th className="px-6 py-4">Platform</th>
                <th className="px-6 py-4">Difficulty</th>
                <th className="px-6 py-4">Topic</th>
                <th className="px-6 py-4">Solved Date</th>
                <th className="px-6 py-4">Revision Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {problems.map((prob) => (
                <tr key={prob._id} className="hover:bg-white/[0.01] text-sm text-dark-200 transition-colors">
                  <td className="px-6 py-4 font-semibold text-white">{prob.problemName}</td>
                  <td className="px-6 py-4 font-light text-xs text-dark-400">{prob.platform}</td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      prob.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15' :
                      prob.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/15' :
                      'bg-red-500/10 text-red-400 border-red-500/15'
                    }`}>
                      {prob.difficulty}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs bg-dark-800 text-dark-300 border border-white/[0.03] px-2 py-1 rounded">
                      {prob.topic}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-light text-xs text-dark-400">{formatDate(prob.solvedDate)}</td>
                  <td className="px-6 py-4 font-light text-xs text-dark-400">
                    {prob.revisionDate ? formatDate(prob.revisionDate) : <span className="text-dark-600">-</span>}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        onClick={() => handleEditClick(prob)}
                        className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded"
                        title="Edit Log"
                      >
                        <FiEdit3 className="text-sm" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(prob._id)}
                        className="p-1 hover:bg-red-500/10 text-dark-400 hover:text-red-400 rounded"
                        title="Delete Log"
                      >
                        <FiTrash2 className="text-sm" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Problem Modal */}
      <DsaProblemModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        problem={selectedProblem}
        onSaveSuccess={handleModalSave}
      />
    </div>
  );
};

export default DsaTrackerView;
