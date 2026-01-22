import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  FiMenu,
  FiSearch,
  FiUpload,
  FiBell,
  FiUser,
  FiLogOut,
  FiSettings,
  FiX,
  FiArrowLeft,
  FiSun,
  FiMoon
} from 'react-icons/fi';
import { logout } from '../../features/auth/authSlice';
import { useTheme } from '../../context/ThemeContext';
import Avatar from '../common/Avatar';

const Header = ({ toggleSidebar, isMobile }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { isDark, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userMenuRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when mobile search opens
  useEffect(() => {
    if (showMobileSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showMobileSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowMobileSearch(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setShowUserMenu(false);
    navigate('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-14 md:h-16 glass z-50 safe-top">
      <div className="h-full flex items-center justify-between pr-4 md:pr-6 lg:pr-8">
        {/* Mobile Search Overlay */}
        {showMobileSearch && (
          <div className="absolute inset-0 bg-white dark:bg-dark-300 flex items-center px-3 z-50 animate-fade-in md:hidden">
            <button
              onClick={() => setShowMobileSearch(false)}
              className="p-2 hover:bg-gray-200 dark:hover:bg-dark-100 rounded-full transition-colors mr-2"
            >
              <FiArrowLeft size={20} />
            </button>
            <form onSubmit={handleSearch} className="flex-1">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search Tasawar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-100 dark:bg-dark-200 border border-gray-300 dark:border-dark-100 rounded-full
                         focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20
                         text-gray-900 dark:text-white placeholder-gray-500"
              />
            </form>
          </div>
        )}

        {/* Left section */}
        <div className="flex items-center">
          {/* Hamburger menu - aligned with sidebar */}
          <div className="w-16 flex items-center justify-center flex-shrink-0">
            <button
              onClick={toggleSidebar}
              className="p-2 hover:bg-gray-200 dark:hover:bg-dark-100 rounded-full transition-all duration-200
                       active:scale-95"
              aria-label="Toggle menu"
            >
              <FiMenu size={22} />
            </button>
          </div>
          <Link to="/" className="flex items-center gap-2 group">
            <img
              src="/tasawar-logo.svg"
              alt="Tasawar"
              className="w-8 h-8 md:w-9 md:h-9 group-hover:scale-105 transition-transform duration-300"
            />
            <span className="text-lg md:text-xl font-display font-semibold hidden sm:block
                           bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Tasawar
            </span>
          </Link>
        </div>

        {/* Center - Search (Desktop) */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl lg:max-w-2xl mx-4 lg:mx-8">
          <div className="flex w-full group">
            <input
              type="text"
              placeholder="Search videos, channels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-5 py-2.5 bg-gray-100 dark:bg-dark-200 border border-gray-300 dark:border-dark-100 rounded-l-full
                       text-gray-900 dark:text-white placeholder-gray-500
                       focus:outline-none focus:border-primary-500 focus:bg-white dark:focus:bg-dark-300
                       transition-all duration-200"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-gray-200 dark:bg-dark-100 border border-l-0 border-gray-300 dark:border-dark-100 rounded-r-full
                       hover:bg-gray-300 dark:hover:bg-dark-50 transition-all duration-200
                       group-focus-within:border-primary-500"
            >
              <FiSearch size={20} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </form>

        {/* Right section */}
        <div className="flex items-center gap-1 md:gap-2">
          {/* Mobile Search Button */}
          <button
            onClick={() => setShowMobileSearch(true)}
            className="p-2 hover:bg-dark-100 dark:hover:bg-dark-100 rounded-full transition-colors md:hidden"
            aria-label="Search"
          >
            <FiSearch size={20} />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 hover:bg-gray-200 dark:hover:bg-dark-100 rounded-full transition-colors"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <FiSun size={20} className="text-yellow-500" /> : <FiMoon size={20} className="text-blue-400" />}
          </button>

          {isAuthenticated ? (
            <>
              {/* Upload Button */}
              <Link
                to="/upload"
                className="hidden sm:flex items-center gap-2 px-3 md:px-4 py-2
                         bg-gray-200 dark:bg-dark-100 hover:bg-gray-300 dark:hover:bg-dark-50 rounded-full transition-all duration-200
                         border border-transparent hover:border-primary-600/50"
                title="Upload video"
              >
                <FiUpload size={18} />
                <span className="hidden lg:inline text-sm font-medium">Upload</span>
              </Link>

              {/* Mobile Upload */}
              <Link
                to="/upload"
                className="p-2 hover:bg-gray-200 dark:hover:bg-dark-100 rounded-full transition-colors sm:hidden"
                aria-label="Upload"
              >
                <FiUpload size={20} />
              </Link>

              {/* Notifications */}
              <button
                onClick={() => navigate('/notifications')}
                className="p-2 hover:bg-gray-200 dark:hover:bg-dark-100 rounded-full transition-colors relative"
                aria-label="Notifications"
                title="Notifications"
              >
                <FiBell size={20} />
                {/* Notification dot */}
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              {/* User Menu */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="ml-1 md:ml-2 rounded-full transition-transform duration-200
                           hover:scale-105 active:scale-95"
                  aria-label="User menu"
                >
                  <Avatar src={user?.avatar} name={user?.channelName} size="small" />
                </button>

                {showUserMenu && (
                  <div className="dropdown-menu right-0 w-64 animate-scale-in">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-dark-100">
                      <div className="flex items-center gap-3">
                        <Avatar src={user?.avatar} name={user?.channelName} size="medium" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">{user?.channelName}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">@{user?.username}</p>
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      <Link
                        to={`/channel/${user?.username}`}
                        className="dropdown-item"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <FiUser size={18} />
                        <span>Your channel</span>
                      </Link>
                      <Link
                        to="/studio"
                        className="dropdown-item"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <FiUpload size={18} />
                        <span>Creator Studio</span>
                      </Link>
                      <Link
                        to="/settings"
                        className="dropdown-item"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <FiSettings size={18} />
                        <span>Settings</span>
                      </Link>

                      {(user?.role === 'admin' || user?.role === 'moderator') && (
                        <>
                          <hr className="my-1 border-gray-200 dark:border-dark-100" />
                          <Link
                            to="/admin"
                            className="dropdown-item text-primary-600 dark:text-primary-400"
                            onClick={() => setShowUserMenu(false)}
                          >
                            <FiSettings size={18} />
                            <span>Admin Dashboard</span>
                          </Link>
                        </>
                      )}
                    </div>

                    <hr className="border-gray-200 dark:border-dark-100" />

                    {/* Logout */}
                    <div className="py-1">
                      <button
                        onClick={handleLogout}
                        className="dropdown-item w-full text-red-400 hover:text-red-300"
                      >
                        <FiLogOut size={18} />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 px-4 py-2
                       bg-gradient-to-r from-primary-600 to-primary-500
                       hover:from-primary-500 hover:to-primary-400
                       text-white rounded-full transition-all duration-300
                       hover:shadow-glow active:scale-95 font-medium text-sm"
            >
              <FiUser size={16} />
              <span className="hidden xs:inline">Sign in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
