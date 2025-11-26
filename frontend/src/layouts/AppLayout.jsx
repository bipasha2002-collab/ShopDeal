import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/navigation/Sidebar.jsx';
import Topbar from '../components/navigation/Topbar.jsx';
import { STICKERS } from '../lib/config.js';

const AppLayout = () => {
  const [showMobileNav, setShowMobileNav] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fdf2f8] via-[#fde1ea] to-[#f2f7fc] dark:from-[#240510] dark:to-[#0c0b10]">
      <div className="max-w-7xl mx-auto px-4 py-6 lg:py-10">
        <div className="grid grid-cols-1 md:grid-cols-[18rem_1fr] gap-6">
          <Sidebar />

          <div>
            <Topbar onMenuToggle={() => setShowMobileNav(true)} />
            <div className="relative">
              <img src={STICKERS.dashboard} alt="Sticker" className="hidden md:block w-28 absolute -top-12 -right-6 opacity-20" />
              <div className="space-y-6">
                <Outlet />
              </div>
            </div>
          </div>
        </div>
      </div>

      {showMobileNav ? (
        <div className="fixed inset-0 bg-black/40 backdrop-blur z-50 md:hidden" onClick={() => setShowMobileNav(false)}>
          <div
            className="absolute top-0 left-0 bottom-0 w-64 bg-brand-plum text-white p-6 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar />
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default AppLayout;
