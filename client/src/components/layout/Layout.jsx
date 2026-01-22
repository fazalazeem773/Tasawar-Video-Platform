import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  // Detect mobile screen
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      // Keep sidebar minimized by default on all screens
      if (mobile) {
        setSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close mobile sidebar on route change
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  // Prevent body scroll when mobile sidebar is open
  useEffect(() => {
    if (isMobile && sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobile, sidebarOpen]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-500 text-gray-900 dark:text-white overflow-x-hidden transition-colors duration-300">
      <Header toggleSidebar={toggleSidebar} isMobile={isMobile} />

      <div className="flex pt-14 md:pt-16 overflow-x-hidden">
        <Sidebar
          isOpen={sidebarOpen}
          isMobile={isMobile}
          onClose={closeSidebar}
        />

        <main
          className={`flex-1 min-h-[calc(100vh-3.5rem)] md:min-h-[calc(100vh-4rem)]
                    transition-all duration-300 ease-out w-0
                    ${!isMobile ? (sidebarOpen ? 'ml-60 lg:ml-64' : 'ml-16') : ''}`}
        >
          <div className="p-4 md:p-6 lg:p-8 w-full">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
};

export default Layout;
