import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import Logo from '../common/Logo';
import { 
  FiGrid, FiCheckSquare, FiBriefcase, FiCode, FiFileText, 
  FiFolder, FiBookOpen, FiCpu, FiBarChart2, FiUser, FiLogOut, FiX 
} from 'react-icons/fi';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navGroups = [
    {
      title: 'Overview',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: FiGrid, end: true },
        { name: 'Analytics', path: '/dashboard/analytics', icon: FiBarChart2 },
      ]
    },
    {
      title: 'Management',
      items: [
        { name: 'Task Manager', path: '/dashboard/tasks', icon: FiCheckSquare },
        { name: 'Placement Tracker', path: '/dashboard/tracker', icon: FiBriefcase },
        { name: 'DSA Tracker', path: '/dashboard/dsa', icon: FiCode },
        { name: 'Resume & AI Scanner', path: '/dashboard/resumes', icon: FiFileText },
        { name: 'Project Portfolio', path: '/dashboard/projects', icon: FiFolder },
        { name: 'Interview Prep', path: '/dashboard/prep', icon: FiBookOpen },
      ]
    },
    {
      title: 'AI Suite',
      items: [
        { name: 'AI Mock Interview', path: '/dashboard/ai/mock', icon: FiCpu },
        { name: 'AI Career Roadmap', path: '/dashboard/ai/roadmap', icon: FiCpu },
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div 
          onClick={toggleSidebar} 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-all duration-300"
        />
      )}

      <aside className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 bg-dark-900 border-r border-white/[0.04] transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Brand Header */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-white/[0.04]">
          <Logo size="sm" />

          <button 
            type="button" 
            onClick={toggleSidebar} 
            className="p-1.5 hover:bg-dark-800 text-dark-400 hover:text-white rounded-lg lg:hidden"
          >
            <FiX className="text-lg" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-6">
          {navGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="flex flex-col gap-1">
              <span className="px-3 text-[10px] font-bold text-dark-500 tracking-wider uppercase mb-1">
                {group.title}
              </span>
              {group.items.map((item, itemIdx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={itemIdx}
                    to={item.path}
                    end={item.end}
                    onClick={() => toggleSidebar(false)} // Close sidebar on nav click on mobile
                    className={({ isActive }) => 
                      `flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-150 ${
                        isActive 
                          ? 'bg-brand-500/10 border-l-2 border-brand-500 text-brand-400 shadow-sm' 
                          : 'text-dark-400 hover:text-dark-100 hover:bg-dark-800/50'
                      }`
                    }
                  >
                    <Icon className="text-lg shrink-0" />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        {/* Profile Footer */}
        <div className="p-4 border-t border-white/[0.04] bg-dark-900/40 flex flex-col gap-3">
          <NavLink 
            to="/dashboard/profile"
            onClick={() => toggleSidebar(false)}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-800/60 transition-colors duration-150"
          >
            <div className="w-9 h-9 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center font-bold text-brand-400 text-sm">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-white truncate">{user?.name || 'Developer'}</span>
              <span className="text-[10px] text-dark-500 truncate">{user?.email || 'user@college.edu'}</span>
            </div>
          </NavLink>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg transition-colors focus:outline-none w-full"
          >
            <FiLogOut className="text-sm shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
