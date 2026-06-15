import React, { useContext, useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { FiMenu, FiSearch, FiUser, FiLogOut, FiSettings } from 'react-icons/fi';

const Header = ({ toggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Close dropdown on click outside
  useEffect(() => {
    const closeDropdown = () => setDropdownOpen(false);
    window.addEventListener('click', closeDropdown);
    return () => window.removeEventListener('click', closeDropdown);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Resolve page breadcrumb title from path
  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path === '/dashboard/analytics') return 'Analytics';
    if (path === '/dashboard/tasks') return 'Task Manager';
    if (path === '/dashboard/tracker') return 'Placement Tracker';
    if (path === '/dashboard/dsa') return 'DSA Tracker';
    if (path === '/dashboard/projects') return 'Project Portfolio';
    if (path === '/dashboard/prep') return 'Interview Preparation';
    if (path === '/dashboard/resumes') return 'Resume & AI Scanner';
    if (path === '/dashboard/ai/mock') return 'AI Mock Interview';
    if (path === '/dashboard/ai/roadmap') return 'AI Career Roadmap';
    if (path === '/dashboard/profile') return 'Profile Settings';
    return 'Dashboard';
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-20 px-6 bg-dark-950/80 backdrop-blur-md border-b border-white/[0.04]">
      {/* Sidebar toggle & Page Title */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSidebar();
          }}
          className="p-1.5 hover:bg-dark-800 text-dark-400 hover:text-white rounded-lg lg:hidden focus:outline-none"
        >
          <FiMenu className="text-xl" />
        </button>

        <span className="font-semibold text-sm md:text-base text-white tracking-tight">
          {getBreadcrumb()}
        </span>
      </div>

      {/* Global Search Bar (Trigger) & User options */}
      <div className="flex items-center gap-6">
        {/* Global Search Input placeholder */}
        <div 
          onClick={() => window.dispatchEvent(new Event('open-global-search'))}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-dark-900 border border-white/[0.06] rounded-lg text-dark-500 hover:text-dark-300 hover:border-white/[0.1] cursor-pointer transition-all w-60 select-none"
        >
          <FiSearch className="text-sm shrink-0" />
          <span className="text-xs flex-1 text-left font-light">Search workspace...</span>
          <kbd className="px-1.5 py-0.5 bg-dark-800 border border-white/[0.05] rounded text-[10px] font-mono tracking-widest text-dark-400 select-none">
            ⌘K
          </kbd>
        </div>

        {/* Small screen Search Trigger button */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('open-global-search'))}
          className="md:hidden p-1.5 text-dark-400 hover:text-white hover:bg-dark-800 rounded-lg focus:outline-none"
        >
          <FiSearch className="text-lg" />
        </button>

        {/* User Options Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDropdownOpen(!dropdownOpen);
            }}
            className="flex items-center gap-2.5 hover:opacity-85 focus:outline-none"
          >
            <div className="w-8 h-8 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center font-bold text-brand-400 text-xs shadow-sm">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
          </button>

          {dropdownOpen && (
            <div 
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 mt-2.5 w-48 bg-dark-900 border border-white/[0.06] rounded-lg shadow-premium py-1.5 z-50 flex flex-col"
            >
              <div className="px-3.5 py-2 border-b border-white/[0.04] mb-1.5 flex flex-col min-w-0">
                <span className="text-xs font-semibold text-white truncate">{user?.name}</span>
                <span className="text-[10px] text-dark-500 truncate">{user?.email}</span>
              </div>

              <Link
                to="/dashboard/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-dark-300 hover:text-white hover:bg-dark-800 transition-colors"
              >
                <FiUser className="text-sm shrink-0" />
                <span>My Profile</span>
              </Link>
              
              <Link
                to="/dashboard/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-dark-300 hover:text-white hover:bg-dark-800 transition-colors"
              >
                <FiSettings className="text-sm shrink-0" />
                <span>Settings</span>
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/5 transition-colors text-left border-t border-white/[0.04] mt-1.5"
              >
                <FiLogOut className="text-sm shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
