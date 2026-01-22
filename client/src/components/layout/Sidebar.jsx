import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  FiHome,
  FiTrendingUp,
  FiUsers,
  FiClock,
  FiThumbsUp,
  FiList,
  FiFolder,
  FiX,
  FiCompass,
  FiFilm
} from 'react-icons/fi';

const Sidebar = ({ isOpen, isMobile, onClose }) => {
  const { isAuthenticated } = useSelector(state => state.auth);

  const mainLinks = [
    { to: '/', icon: FiHome, label: 'Home' },
    { to: '/trending', icon: FiTrendingUp, label: 'Trending' },
    { to: '/subscriptions', icon: FiUsers, label: 'Subscriptions', auth: true }
  ];

  const libraryLinks = [
    { to: '/library', icon: FiFolder, label: 'Library', auth: true },
    { to: '/library?tab=history', icon: FiClock, label: 'History', auth: true },
    { to: '/library?tab=liked', icon: FiThumbsUp, label: 'Liked videos', auth: true },
    { to: '/library?tab=playlists', icon: FiList, label: 'Playlists', auth: true }
  ];

  const NavItem = ({ to, icon: Icon, label }) => (
    <NavLink
      to={to}
      onClick={() => isMobile && onClose?.()}
      className={({ isActive }) =>
        `flex items-center ${isOpen ? 'gap-4 px-4' : 'justify-center px-2'} py-3 rounded-xl transition-all duration-200 group
        ${isActive
          ? 'bg-primary-600/20 text-primary-600 dark:text-primary-400'
          : 'hover:bg-gray-200 dark:hover:bg-dark-100 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
        }`
      }
      title={!isOpen ? label : undefined}
    >
      <Icon size={20} className="flex-shrink-0 group-hover:scale-110 transition-transform" />
      {isOpen && (
        <span className="font-medium whitespace-nowrap">
          {label}
        </span>
      )}
    </NavLink>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Mobile Header */}
      {isMobile && (
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-100">
          <div className="flex items-center gap-3">
            <img src="/tasawar-logo.svg" alt="Tasawar" className="w-9 h-9" />
            <span className="text-xl font-display font-semibold">Tasawar</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 dark:hover:bg-dark-100 rounded-full transition-colors"
            aria-label="Close menu"
          >
            <FiX size={22} />
          </button>
        </div>
      )}

      {/* Navigation */}
      <div className={`flex-1 overflow-y-auto scrollbar-hide ${isOpen ? 'p-3' : 'p-2'}`}>
        {/* Main navigation */}
        <nav className="space-y-1">
          {mainLinks.map((link) => (
            (!link.auth || isAuthenticated) && (
              <NavItem key={link.to} {...link} />
            )
          ))}
        </nav>

        {isAuthenticated && (
          <>
            <hr className="my-4 border-gray-200 dark:border-dark-100" />

            {/* Library section */}
            {isOpen && (
              <h3 className="px-4 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                Your Library
              </h3>
            )}
            <nav className="space-y-1">
              {libraryLinks.map((link) => (
                <NavItem key={link.to + link.label} {...link} />
              ))}
            </nav>
          </>
        )}

        {isOpen && (
          <>
            <hr className="my-4 border-gray-200 dark:border-dark-100" />

            {/* Footer Info */}
            <div className="px-4 py-3">
              <div className="p-4 bg-gray-100 dark:bg-dark-200/50 rounded-xl border border-gray-200 dark:border-dark-100">
                <h4 className="font-semibold text-primary-600 dark:text-primary-400 mb-2">Tasawar</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Islamic Video Platform
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 leading-relaxed">
                  Spreading Islamic knowledge.
                  Ad-free. Donation-supported.
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-600">
                <button onClick={() => toast.info('About page coming soon')} className="hover:text-gray-700 dark:hover:text-gray-400 cursor-pointer">About</button>
                <span>•</span>
                <button onClick={() => toast.info('Donation feature coming soon. JazakAllahu Khairan!')} className="hover:text-primary-600 dark:hover:text-primary-400 cursor-pointer text-primary-600 dark:text-primary-500 font-medium">Donate</button>
                <span>•</span>
                <button onClick={() => toast.info('Contact page coming soon')} className="hover:text-gray-700 dark:hover:text-gray-400 cursor-pointer">Contact</button>
              </div>

              <p className="mt-3 text-xs text-gray-400 dark:text-gray-600">
                © 2024 Tasawar
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );

  // Mobile sidebar (drawer)
  if (isMobile) {
    return (
      <>
        {/* Overlay */}
        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300
                    ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={onClose}
        />

        {/* Drawer */}
        <aside
          className={`fixed left-0 top-0 h-full w-72 bg-white dark:bg-dark-300 z-50
                    transform transition-transform duration-300 ease-out shadow-2xl
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
        >
          {sidebarContent}
        </aside>
      </>
    );
  }

  // Desktop sidebar - minimized when closed (shows icons only)
  return (
    <aside
      className={`fixed left-0 top-14 md:top-16 h-[calc(100vh-3.5rem)] md:h-[calc(100vh-4rem)]
                bg-white/95 dark:bg-dark-300/95 backdrop-blur-sm transition-all duration-300 ease-out
                border-r border-gray-200 dark:border-dark-100/50 z-30 overflow-hidden
                ${isOpen ? 'w-60 lg:w-64' : 'w-16'}`}
    >
      {sidebarContent}
    </aside>
  );
};

export default Sidebar;
