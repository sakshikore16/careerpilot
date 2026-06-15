import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import GlobalSearchModal from '../common/GlobalSearchModal';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = (state) => {
    if (state !== undefined) {
      setSidebarOpen(state);
    } else {
      setSidebarOpen(!sidebarOpen);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 text-dark-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 transition-all duration-300">
        {/* App Header */}
        <Header toggleSidebar={toggleSidebar} />

        {/* Viewport Outlet Container */}
        <main className="flex-1 overflow-y-auto bg-dark-950">
          <Outlet />
        </main>
      </div>

      {/* Global Search Overlay Modal */}
      <GlobalSearchModal />
    </div>
  );
};

export default DashboardLayout;
