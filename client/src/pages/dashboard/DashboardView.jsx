import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { 
  FiCheckCircle, FiCalendar, FiClock, FiCode, FiFileText, 
  FiPlus, FiArrowRight, FiActivity, FiTrendingUp, FiAward,
  FiBriefcase, FiAlertCircle 
} from 'react-icons/fi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { fetchDashboardStats } from '../../services/analyticsService';
import { updateTask } from '../../services/taskService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

const DashboardView = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    const result = await fetchDashboardStats();
    setLoading(false);
    if (result.success) {
      setStats(result.stats);
    } else {
      setError(result.message || 'Failed to load dashboard metrics.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleTask = async (taskId, currentStatus) => {
    const newStatus = currentStatus === 'Completed' ? 'Todo' : 'Completed';
    const result = await updateTask(taskId, { status: newStatus });
    if (result.success) {
      // Reload stats to update counts and productivity charts dynamically
      const statsResult = await fetchDashboardStats();
      if (statsResult.success) {
        setStats(statsResult.stats);
      }
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-4">
        <Loader />
        <p className="text-xs text-dark-400 font-light">Loading placement metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-3 text-center">
        <FiAlertCircle className="text-3xl text-red-500" />
        <p className="text-sm font-medium text-white">{error}</p>
        <Button size="xs" onClick={loadData}>Reload Statistics</Button>
      </div>
    );
  }

  if (!stats) return null;

  // Productivity Chart Configuration (DSA Solved vs. Tasks Checked off last 7 days)
  const chartData = {
    labels: stats.dateLabels,
    datasets: [
      {
        label: 'DSA Solved',
        data: stats.solvedLast7Days,
        borderColor: '#8b5cf6', // Violet
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.3,
        borderWidth: 2,
        pointBackgroundColor: '#8b5cf6',
      },
      {
        label: 'Tasks Completed',
        data: stats.completedTasksLast7Days,
        borderColor: '#10b981', // Emerald
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        fill: true,
        tension: 0.3,
        borderWidth: 2,
        pointBackgroundColor: '#10b981',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#a1a1aa',
          font: { size: 11, family: 'Inter' }
        }
      },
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
        grid: { color: 'rgba(255,255,255,0.02)' },
        ticks: { color: '#71717a', font: { size: 10 } }
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.03)' },
        ticks: { color: '#71717a', font: { size: 10 } },
        suggestedMin: 0
      }
    }
  };

  // DSA Difficulty Doughnut config
  const dsaDoughnutData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [{
      data: [
        stats.dsaDifficultyCounts.Easy,
        stats.dsaDifficultyCounts.Medium,
        stats.dsaDifficultyCounts.Hard
      ],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444'], // green, orange, red
      borderWidth: 0,
      hoverOffset: 4
    }]
  };

  const dsaDoughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#18181b',
        titleColor: '#fff',
        bodyColor: '#a1a1aa',
        borderColor: 'rgba(255,255,255,0.08)',
        borderWidth: 1,
      }
    }
  };

  const getActivityConfig = (type) => {
    switch (type) {
      case 'dsa':
        return { icon: FiCode, color: 'text-violet-400 bg-violet-500/10' };
      case 'application':
        return { icon: FiBriefcase, color: 'text-brand-400 bg-brand-500/10' };
      case 'task':
        return { icon: FiCheckCircle, color: 'text-emerald-400 bg-emerald-500/10' };
      default:
        return { icon: FiActivity, color: 'text-dark-400 bg-dark-800' };
    }
  };

  const formatActivityTime = (dateStr) => {
    const diff = new Date() - new Date(dateStr);
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 60) return `${mins <= 0 ? 'Just now' : `${mins}m ago`}`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const formatInterviewDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white">
      
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Welcome back, {user?.name || 'Developer'}!
          </h1>
          <p className="text-sm text-dark-400 font-light mt-0.5">
            Your personal dashboard is active. You have {stats.pendingTasksCount} pending tasks today.
          </p>
        </div>

        {/* Streaks & Readiness Indicator */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-dark-900 border border-white/[0.04] px-4 py-2 rounded-lg">
            <FiActivity className="text-orange-400 text-lg animate-pulse" />
            <div className="flex flex-col">
              <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">DSA Streak</span>
              <span className="text-sm font-bold text-white">{stats.streak} Days</span>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-dark-900 border border-white/[0.04] px-4 py-2 rounded-lg">
            <FiAward className="text-brand-400 text-lg" />
            <div className="flex flex-col">
              <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Profile Score</span>
              <span className="text-sm font-bold text-white">{stats.atsScore}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <Link to="/dashboard/tasks">
          <Button variant="glass" size="sm" className="w-full flex justify-start py-3" icon={FiPlus}>
            New Task
          </Button>
        </Link>
        <Link to="/dashboard/tracker">
          <Button variant="glass" size="sm" className="w-full flex justify-start py-3" icon={FiPlus}>
            Log Application
          </Button>
        </Link>
        <Link to="/dashboard/dsa">
          <Button variant="glass" size="sm" className="w-full flex justify-start py-3" icon={FiCode}>
            Log DSA Problem
          </Button>
        </Link>
        <Link to="/dashboard/resumes">
          <Button variant="glass" size="sm" className="w-full flex justify-start py-3" icon={FiFileText}>
            Manage Resumes
          </Button>
        </Link>
        <Link to="/dashboard/resumes">
          <Button variant="glass" size="sm" className="w-full flex justify-start py-3" icon={FiAward}>
            AI Resume Scan
          </Button>
        </Link>
      </div>

      {/* Primary Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Column 1: Tasks & Weekly performance */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          
          {/* Productivity Chart */}
          <Card hoverable={false} className="flex-1 flex flex-col gap-4 min-h-[300px] border border-white/[0.03]">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <h2 className="text-base font-semibold text-white tracking-tight">Weekly Performance</h2>
                <span className="text-xs text-dark-500 font-light mt-0.5">DSA Solved and Tasks checked-off</span>
              </div>
              <span className="text-xs text-brand-400 flex items-center gap-1">
                <FiTrendingUp /> Live statistics
              </span>
            </div>
            <div className="flex-1 min-h-[220px] relative">
              <Line data={chartData} options={chartOptions} />
            </div>
          </Card>

          {/* Today's Focus (Tasks) */}
          <Card hoverable={false} className="flex flex-col gap-4 border border-white/[0.03]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white tracking-tight">Today's Focus</h2>
              <Link to="/dashboard/tasks" className="text-xs text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-1">
                All Tasks ({stats.totalTasks}) <FiArrowRight />
              </Link>
            </div>
            
            <div className="flex flex-col gap-2.5">
              {stats.pendingTasks?.map((task) => (
                <div 
                  key={task._id} 
                  onClick={() => handleToggleTask(task._id, task.status)}
                  className="flex items-center justify-between p-3.5 bg-dark-900 border border-white/[0.04] rounded-lg hover:border-white/[0.08] cursor-pointer transition-all duration-150"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={task.status === 'Completed'}
                      onChange={() => {}} // handled by parent click
                      className="rounded bg-dark-950 border-white/[0.08] text-brand-500 focus:ring-brand-500 focus:ring-offset-0 focus:outline-none w-4.5 h-4.5 cursor-pointer"
                    />
                    <span className={`text-sm ${task.status === 'Completed' ? 'line-through text-dark-500' : 'text-dark-200'}`}>
                      {task.title}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    task.priority === 'High' ? 'bg-red-500/10 text-red-400 border border-red-500/15' : 'bg-orange-500/10 text-orange-400 border border-orange-500/15'
                  }`}>
                    {task.priority}
                  </span>
                </div>
              ))}

              {(!stats.pendingTasks || stats.pendingTasks.length === 0) && (
                <div className="text-center py-6 text-xs text-dark-500 font-light border border-dashed border-white/[0.04] rounded-lg">
                  No pending tasks for today! Enjoy the clear schedule.
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Column 2: Placements & DSA Metrics */}
        <div className="flex flex-col gap-6">

          {/* DSA Metrics */}
          <Card hoverable={false} className="flex flex-col gap-4 border border-white/[0.03]">
            <h2 className="text-base font-semibold text-white tracking-tight">DSA Progress</h2>
            <div className="flex items-center gap-6 justify-between py-2">
              <div className="w-24 h-24 relative shrink-0">
                <Doughnut data={dsaDoughnutData} options={dsaDoughnutOptions} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-white">{stats.totalDsaSolved}</span>
                  <span className="text-[9px] text-dark-500 font-medium uppercase tracking-wider">Solved</span>
                </div>
              </div>
              <div className="flex-1 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-dark-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Easy</span>
                  <span className="font-semibold text-white">{stats.dsaDifficultyCounts.Easy} solved</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-dark-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Medium</span>
                  <span className="font-semibold text-white">{stats.dsaDifficultyCounts.Medium} solved</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-dark-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-red-500" /> Hard</span>
                  <span className="font-semibold text-white">{stats.dsaDifficultyCounts.Hard} solved</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Primary Resume Preview */}
          <Card hoverable={false} className="flex flex-col gap-4 border border-white/[0.03]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white tracking-tight">Primary Resume</h2>
              <Link to="/dashboard/resumes" className="text-xs text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-1">
                Manage <FiArrowRight />
              </Link>
            </div>
            {stats.primaryResume ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white font-medium truncate">{stats.primaryResume.name}</span>
                  <span className="text-[10px] text-brand-400 uppercase">{stats.primaryResume.resumeType}</span>
                </div>
                <div className="w-full h-48 rounded-lg border border-white/[0.06] bg-dark-950 flex flex-col items-center justify-center gap-3 p-4">
                  <FiFileText className="text-4xl text-brand-400" />
                  <span className="text-xs text-dark-300 font-light truncate max-w-full px-4">
                    {stats.primaryResume.name}
                  </span>
                  <a
                    href={stats.primaryResume.cloudinaryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-1.5 bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 text-xs font-semibold rounded-lg border border-brand-500/20 transition-all"
                  >
                    View Resume PDF
                  </a>
                </div>
                <Link to="/dashboard/resumes">
                  <Button size="xs" variant="glass" className="w-full">Run AI Resume Scan</Button>
                </Link>
              </div>
            ) : (
              <div className="text-center py-6 flex flex-col items-center gap-3 border border-dashed border-white/[0.04] rounded-lg">
                <FiFileText className="text-2xl text-dark-600" />
                <p className="text-xs text-dark-500 font-light">Upload a resume to preview and analyze it here.</p>
                <Link to="/dashboard/resumes">
                  <Button size="xs">Upload Resume</Button>
                </Link>
              </div>
            )}
          </Card>

          {/* Upcoming Interviews */}
          <Card hoverable={false} className="flex flex-col gap-4 border border-white/[0.03]">
            <h2 className="text-base font-semibold text-white tracking-tight">Upcoming Interviews</h2>
            <div className="flex flex-col gap-3">
              {stats.upcomingInterviews?.map((interview) => (
                <div key={interview._id} className="p-3 bg-dark-900 border border-white/[0.04] rounded-lg flex gap-3.5 items-start">
                  <div className="p-2 bg-brand-500/10 rounded-lg text-brand-400 shrink-0 text-sm">
                    <FiCalendar />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-white truncate">{interview.company}</h4>
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-500/10 text-brand-400">
                        Interview
                      </span>
                    </div>
                    <p className="text-xs text-dark-400 truncate mt-0.5">{interview.role}</p>
                    <div className="flex items-center gap-2 text-[10px] text-dark-500 font-light mt-1.5">
                      <span className="flex items-center gap-1">
                        <FiCalendar /> {formatInterviewDate(interview.interviewDate)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {(!stats.upcomingInterviews || stats.upcomingInterviews.length === 0) && (
                <div className="text-center py-6 text-xs text-dark-500 font-light border border-dashed border-white/[0.04] rounded-lg">
                  No interviews scheduled. Keep applying!
                </div>
              )}
            </div>
          </Card>

          {/* Recent Applications */}
          <Card hoverable={false} className="flex flex-col gap-4 border border-white/[0.03]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white tracking-tight">Recent Applications</h2>
              <Link to="/dashboard/tracker" className="text-xs text-brand-400 hover:text-brand-300 transition-colors flex items-center gap-1">
                Tracker ({stats.totalApplications}) <FiArrowRight />
              </Link>
            </div>
            <div className="flex flex-col gap-2.5">
              {stats.recentApplications?.map((app) => (
                <div key={app._id} className="flex justify-between items-center p-3 bg-dark-900 border border-white/[0.04] rounded-lg">
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-white truncate">{app.company}</h4>
                    <p className="text-xs text-dark-400 truncate mt-0.5">{app.role}</p>
                  </div>
                  <div className="flex flex-col items-end shrink-0 gap-1">
                    <span className="text-xs font-bold text-white">{app.ctc || 'N/A'}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      app.status === 'OA' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/15' :
                      app.status === 'Interview' ? 'bg-brand-500/10 text-brand-400 border border-brand-500/15' :
                      app.status === 'Offer' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' :
                      'bg-dark-700 text-dark-400 border border-dark-600'
                    }`}>
                      {app.status}
                    </span>
                  </div>
                </div>
              ))}

              {(!stats.recentApplications || stats.recentApplications.length === 0) && (
                <div className="text-center py-6 text-xs text-dark-500 font-light border border-dashed border-white/[0.04] rounded-lg">
                  No applications logged yet.
                </div>
              )}
            </div>
          </Card>

          {/* Recent Activity */}
          <Card hoverable={false} className="flex flex-col gap-4 border border-white/[0.03]">
            <h2 className="text-base font-semibold text-white tracking-tight">Recent Activity</h2>
            <div className="flex flex-col gap-4 relative pl-3 border-l border-white/[0.04]">
              {stats.recentActivity?.map((act, idx) => {
                const config = getActivityConfig(act.type);
                const ActIcon = config.icon;
                return (
                  <div key={idx} className="flex gap-3 relative">
                    {/* Bullet marker */}
                    <div className="absolute -left-[18px] top-1 w-2.5 h-2.5 rounded-full bg-dark-950 border border-white/[0.08] flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <span className="text-xs text-dark-200 font-medium leading-relaxed">{act.text}</span>
                      <span className="text-[10px] text-dark-500 font-light">{formatActivityTime(act.time)}</span>
                    </div>
                  </div>
                );
              })}

              {(!stats.recentActivity || stats.recentActivity.length === 0) && (
                <div className="text-center py-4 text-xs text-dark-500 font-light italic">
                  No recent achievements logged.
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
