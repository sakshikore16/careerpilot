import React, { useState, useEffect } from 'react';
import { 
  FiBriefcase, FiPlus, FiSearch, FiMapPin, FiCalendar, FiClock, 
  FiTrash2, FiEdit3, FiSliders, FiList, FiGrid, FiAlertCircle 
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
import ApplicationModal from './ApplicationModal';
import { fetchApplications, updateApplication, deleteApplication } from '../../services/applicationService';

const PlacementTrackerView = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSort, setSelectedSort] = useState('applicationDate:desc');
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'list'

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  const columns = [
    { title: 'Wishlist', status: 'Wishlist', color: 'border-dark-700 bg-dark-900/40 text-dark-400' },
    { title: 'Applied', status: 'Applied', color: 'border-brand-500/20 bg-brand-500/5 text-brand-400' },
    { title: 'Online Assessment', status: 'Online Assessment', color: 'border-amber-500/20 bg-amber-500/5 text-amber-400' },
    { title: 'Interview / HR', status: ['Interview', 'HR Round'], color: 'border-violet-500/20 bg-violet-500/5 text-violet-400' },
    { title: 'Offers', status: 'Offer', color: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-400' },
    { title: 'Rejected', status: 'Rejected', color: 'border-red-500/20 bg-red-500/5 text-red-400' }
  ];

  useEffect(() => {
    loadApplications();
  }, [selectedSort]);

  // Debounced search query
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      loadApplications();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const loadApplications = async () => {
    setLoading(true);
    setError('');

    const params = {
      sortBy: selectedSort
    };

    if (searchQuery.trim()) params.q = searchQuery;

    const result = await fetchApplications(params);
    setLoading(false);

    if (result.success) {
      setApplications(result.applications);
    } else {
      setError(result.message);
    }
  };

  const handleStatusChange = async (app, newStatus) => {
    const result = await updateApplication(app._id, { status: newStatus });
    if (result.success) {
      setApplications(applications.map(a => a._id === app._id ? result.application : a));
    }
  };

  const handleEditClick = (app) => {
    setSelectedApp(app);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setSelectedApp(null);
    setModalOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Are you sure you want to delete this application log?')) {
      const result = await deleteApplication(id);
      if (result.success) {
        setApplications(applications.filter(a => a._id !== id));
      }
    }
  };

  const handleModalSave = (savedApp, isEditMode) => {
    if (isEditMode) {
      setApplications(applications.map(a => a._id === savedApp._id ? savedApp : a));
    } else {
      setApplications([savedApp, ...applications]);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Funnel calculations
  const totalCount = applications.length;
  const wishlistCount = applications.filter(a => a.status === 'Wishlist').length;
  const appliedCount = applications.filter(a => a.status === 'Applied').length;
  const oaCount = applications.filter(a => a.status === 'Online Assessment').length;
  const interviewCount = applications.filter(a => ['Interview', 'HR Round'].includes(a.status)).length;
  const offerCount = applications.filter(a => a.status === 'Offer').length;
  const rejectedCount = applications.filter(a => a.status === 'Rejected').length;

  const responseRate = totalCount > 0 
    ? (((oaCount + interviewCount + offerCount + rejectedCount) / totalCount) * 100).toFixed(1)
    : '0.0';
  
  const offerRate = totalCount > 0 
    ? ((offerCount / totalCount) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col gap-6 selection:bg-brand-500 selection:text-white">
      
      {/* Header & Quick stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FiBriefcase className="text-brand-500" /> Placement Tracker
          </h1>
          <p className="text-xs text-dark-500 font-light mt-0.5">Track and analyze your job applications and funnel conversion stages.</p>
        </div>

        <Button size="sm" onClick={handleAddClick} icon={FiPlus}>
          Log Application
        </Button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Total Logs</span>
            <span className="text-xl font-bold text-white mt-1">{totalCount}</span>
          </div>
          <FiBriefcase className="text-xl text-dark-500" />
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Response Rate</span>
            <span className="text-xl font-bold text-brand-400 mt-1">{responseRate}%</span>
          </div>
          <span className="text-[10px] text-dark-400 font-light mt-1">OAs/Interviews</span>
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Active Interviews</span>
            <span className="text-xl font-bold text-violet-400 mt-1">{interviewCount}</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-violet-500 animate-pulse" />
        </Card>
        <Card hoverable={false} className="p-4 bg-dark-900 border border-white/[0.03] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-dark-500 font-bold uppercase tracking-wider">Offers Secured</span>
            <span className="text-xl font-bold text-emerald-400 mt-1">{offerCount}</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
            {offerRate}% rate
          </span>
        </Card>
      </div>

      {/* Toolbar / Filters */}
      <Card hoverable={false} className="p-4 flex flex-col md:flex-row gap-4 justify-between items-center border border-white/[0.03] bg-dark-900/60 backdrop-blur-md">
        
        {/* Search Field */}
        <div className="relative w-full md:max-w-xs">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-500 text-sm" />
          <input
            type="text"
            placeholder="Search company, role or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-dark-950 border border-white/[0.08] text-dark-100 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-brand-500 transition-all duration-200"
          />
        </div>

        {/* View mode toggle & sorting options */}
        <div className="w-full flex sm:flex-row gap-3 items-center justify-end">
          
          {/* Sorting */}
          <select
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            className="w-full sm:w-auto bg-dark-950 border border-white/[0.08] text-dark-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-brand-500"
          >
            <option value="applicationDate:desc">Application Date (Newest)</option>
            <option value="applicationDate:asc">Application Date (Oldest)</option>
            <option value="packageLPA:desc">Package (Highest CTC)</option>
            <option value="packageLPA:asc">Package (Lowest CTC)</option>
          </select>

          {/* View Mode Toggle buttons */}
          <div className="flex bg-dark-950 border border-white/[0.08] rounded-lg p-0.5 shrink-0">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'kanban' ? 'bg-brand-500/10 text-brand-400' : 'text-dark-400 hover:text-white'}`}
              title="Kanban Board View"
            >
              <FiGrid className="text-sm" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-brand-500/10 text-brand-400' : 'text-dark-400 hover:text-white'}`}
              title="Structured List View"
            >
              <FiList className="text-sm" />
            </button>
          </div>
        </div>
      </Card>

      {/* Main Content Viewport */}
      {loading ? (
        <div className="py-20 flex justify-center"><Loader /></div>
      ) : error ? (
        <div className="py-12 text-center text-red-400 flex flex-col items-center gap-2">
          <FiAlertCircle className="text-3xl" />
          <span>{error}</span>
        </div>
      ) : applications.length === 0 ? (
        <Card hoverable={false} className="py-20 border border-dashed border-white/[0.08] bg-transparent flex flex-col items-center gap-3">
          <FiBriefcase className="text-4xl text-dark-600" />
          <div className="flex flex-col items-center gap-1">
            <span className="text-sm font-semibold text-white">No applications tracked yet</span>
            <span className="text-xs text-dark-500 font-light">Add companies to build your placement tracker.</span>
          </div>
          <Button size="sm" variant="secondary" className="mt-2" onClick={handleAddClick}>
            Log First Application
          </Button>
        </Card>
      ) : viewMode === 'kanban' ? (
        
        // KANBAN BOARD VIEW
        <div className="flex gap-4 overflow-x-auto pb-4 select-none min-h-[500px]">
          {columns.map((col, colIdx) => {
            // Filter applications matching status column (supports single status or array of statuses e.g. for interview/hr)
            const colApps = applications.filter(a => {
              if (Array.isArray(col.status)) {
                return col.status.includes(a.status);
              }
              return a.status === col.status;
            });

            return (
              <div 
                key={colIdx} 
                className="w-80 shrink-0 flex flex-col gap-3.5 bg-dark-900/15 border border-white/[0.02] rounded-xl p-3"
              >
                {/* Column header */}
                <div className={`flex justify-between items-center px-2 py-1.5 border-b-2 rounded-t-lg ${col.color}`}>
                  <span className="text-xs font-bold uppercase tracking-wider">{col.title}</span>
                  <span className="text-xs font-bold bg-dark-900 border border-white/[0.05] text-dark-400 px-2 py-0.5 rounded-full">
                    {colApps.length}
                  </span>
                </div>

                {/* Column cards container */}
                <div className="flex-1 flex flex-col gap-3 overflow-y-auto">
                  {colApps.map(app => (
                    <Card 
                      key={app._id} 
                      hoverable={true} 
                      className="p-4 border border-white/[0.03] bg-dark-900/60 flex flex-col gap-3"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-sm font-semibold text-white truncate">{app.company}</h4>
                          <span className="text-xs font-bold text-brand-400 shrink-0">{app.packageLPA} LPA</span>
                        </div>
                        <p className="text-xs text-dark-400 truncate">{app.role}</p>
                      </div>

                      <div className="flex flex-col gap-1 text-[10px] text-dark-500 font-light">
                        <span className="flex items-center gap-1.5"><FiMapPin /> {app.location}</span>
                        <span className="flex items-center gap-1.5"><FiCalendar /> {formatDate(app.applicationDate)}</span>
                        
                        {/* Interview Date helper */}
                        {app.interviewDate && (
                          <span className="flex items-center gap-1.5 text-violet-400 font-medium mt-1">
                            <FiClock /> {new Date(app.interviewDate).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>

                      {/* Card Actions */}
                      <div className="flex justify-between items-center border-t border-white/[0.04] pt-3 mt-1">
                        {/* Status switcher */}
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app, e.target.value)}
                          className="bg-dark-950 border border-white/[0.08] text-[10px] font-bold rounded px-1.5 py-0.5 text-dark-400 focus:outline-none cursor-pointer"
                        >
                          <option value="Wishlist">Wishlist</option>
                          <option value="Applied">Applied</option>
                          <option value="Online Assessment">OA</option>
                          <option value="Interview">Interview</option>
                          <option value="HR Round">HR Round</option>
                          <option value="Offer">Offer</option>
                          <option value="Rejected">Rejected</option>
                        </select>

                        {/* Modifiers */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditClick(app)}
                            className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded"
                            title="Edit"
                          >
                            <FiEdit3 className="text-xs" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(app._id)}
                            className="p-1 hover:bg-red-500/10 text-dark-400 hover:text-red-400 rounded"
                            title="Delete"
                          >
                            <FiTrash2 className="text-xs" />
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        
        // STRUCTURED LIST VIEW
        <Card hoverable={false} className="p-0 border border-white/[0.04] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-dark-900 border-b border-white/[0.04] text-[10px] font-bold uppercase tracking-wider text-dark-500">
                <th className="px-6 py-4">Company</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Package</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Applied Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.03]">
              {applications.map((app) => (
                <tr key={app._id} className="hover:bg-white/[0.01] text-sm text-dark-200 transition-colors">
                  <td className="px-6 py-4 font-semibold text-white">{app.company}</td>
                  <td className="px-6 py-4">{app.role}</td>
                  <td className="px-6 py-4 text-brand-400 font-semibold">{app.packageLPA} LPA</td>
                  <td className="px-6 py-4">{app.location}</td>
                  <td className="px-6 py-4 font-light text-xs text-dark-400">{formatDate(app.applicationDate)}</td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      app.status === 'Offer' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      app.status === 'Rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                      app.status === 'Online Assessment' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                      app.status === 'Interview' || app.status === 'HR Round' ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' :
                      'bg-dark-800 text-dark-400 border-white/[0.04]'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        onClick={() => handleEditClick(app)}
                        className="p-1 hover:bg-dark-800 text-dark-400 hover:text-white rounded"
                        title="Edit Log"
                      >
                        <FiEdit3 className="text-sm" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(app._id)}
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

      {/* Application Creation / Modification Modal */}
      <ApplicationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        application={selectedApp}
        onSaveSuccess={handleModalSave}
      />
    </div>
  );
};

export default PlacementTrackerView;
