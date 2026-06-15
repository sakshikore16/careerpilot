import React, { useState, useEffect } from 'react';
import { FiBarChart2, FiTrendingUp, FiAward, FiAlertCircle } from 'react-icons/fi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { fetchDashboardStats } from '../../services/analyticsService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const AnalyticsView = () => {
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
      setError(result.message || 'Failed to load analytics.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-4">
        <Loader />
        <p className="text-xs text-dark-400 font-light">Loading analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-64 flex flex-col items-center justify-center gap-3 text-center">
        <FiAlertCircle className="text-3xl text-red-500" />
        <p className="text-sm font-medium text-white">{error}</p>
        <Button size="xs" onClick={loadData}>Retry</Button>
      </div>
    );
  }

  if (!stats) return null;

  const chartData = {
    labels: stats.dateLabels,
    datasets: [
      {
        label: 'DSA Solved',
        data: stats.solvedLast7Days,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.3,
        borderWidth: 2,
      },
      {
        label: 'Tasks Completed',
        data: stats.completedTasksLast7Days,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        fill: true,
        tension: 0.3,
        borderWidth: 2,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#a1a1aa', font: { size: 11 } } }
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.02)' }, ticks: { color: '#71717a' } },
      y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#71717a' }, suggestedMin: 0 }
    }
  };

  const dsaDoughnutData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [{
      data: [
        stats.dsaDifficultyCounts.Easy,
        stats.dsaDifficultyCounts.Medium,
        stats.dsaDifficultyCounts.Hard
      ],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
      borderWidth: 0,
    }]
  };

  const placementData = {
    labels: Object.keys(stats.stageCounts),
    datasets: [{
      data: Object.values(stats.stageCounts),
      backgroundColor: ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#10b981', '#ef4444'],
      borderWidth: 0,
    }]
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <FiBarChart2 className="text-brand-500" /> Analytics
        </h1>
        <p className="text-xs text-dark-500 font-light mt-0.5">
          Track your placement prep progress, DSA streaks, and profile readiness.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Profile Score', value: `${stats.atsScore}%`, icon: FiAward },
          { label: 'DSA Streak', value: `${stats.streak} days`, icon: FiTrendingUp },
          { label: 'Tasks Done', value: stats.completedTasksCount, icon: FiBarChart2 },
          { label: 'Applications', value: stats.totalApplications, icon: FiBarChart2 },
        ].map((item) => (
          <Card key={item.label} hoverable={false} className="p-4 border border-white/[0.03]">
            <span className="text-[10px] text-dark-500 uppercase tracking-wider">{item.label}</span>
            <p className="text-xl font-bold text-white mt-1">{item.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card hoverable={false} className="p-5 min-h-[320px] flex flex-col gap-4 border border-white/[0.03]">
          <h2 className="text-sm font-semibold text-white">Weekly Activity</h2>
          <div className="flex-1 min-h-[240px]">
            <Line data={chartData} options={chartOptions} />
          </div>
        </Card>

        <Card hoverable={false} className="p-5 min-h-[320px] flex flex-col gap-4 border border-white/[0.03]">
          <h2 className="text-sm font-semibold text-white">DSA by Difficulty</h2>
          <div className="flex-1 min-h-[240px] flex items-center justify-center">
            <div className="w-48 h-48">
              <Doughnut data={dsaDoughnutData} options={{ maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'bottom', labels: { color: '#a1a1aa' } } } }} />
            </div>
          </div>
        </Card>

        <Card hoverable={false} className="p-5 min-h-[320px] flex flex-col gap-4 border border-white/[0.03] lg:col-span-2">
          <h2 className="text-sm font-semibold text-white">Placement Pipeline</h2>
          <div className="flex-1 min-h-[240px] max-w-xl mx-auto w-full">
            <Doughnut data={placementData} options={{ maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'right', labels: { color: '#a1a1aa' } } } }} />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsView;
