import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiOutlineMenu, HiOutlineX, HiOutlineHeart, HiOutlineBell,
  HiOutlineUser, HiOutlineMoon, HiOutlineSun, HiOutlineLogout,
  HiOutlineHome, HiOutlineSearch, HiOutlineViewGrid, HiOutlineCalendar,
  HiOutlineShieldCheck
} from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { notificationService } from '../../services/notificationService';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: '/', label: 'Home', icon: HiOutlineHome },
    { path: '/search', label: 'Explore', icon: HiOutlineSearch },
  ];

  // Scroll listener for navbar background transition
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); setProfileOpen(false); }, [location.pathname]);

  // Fetch unread notification count
  useEffect(() => {
    if (user) {
      notificationService.getMy()
        .then(({ data }) => setUnreadCount(data.notifications?.filter(n => !n.read).length || 0))
        .catch(() => {});
    }
  }, [user, location.pathname]);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate('/');
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 glass-light transition-all duration-300 ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:shadow-xl transition-shadow">
              H
            </div>
            <span className="font-display text-xl font-bold gradient-text hidden sm:block">
              HostelHub
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(path)
                    ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400'
                    : 'text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1.5">
            {/* Dark mode toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200 hover:scale-105"
              aria-label="Toggle dark mode"
            >
              <motion.div key={darkMode ? 'sun' : 'moon'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.2 }}>
                {darkMode ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
              </motion.div>
            </button>

            {user ? (
              <>
                <Link to="/favorites" className="p-2.5 rounded-xl text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200 hover:scale-105 relative">
                  <HiOutlineHeart className="w-5 h-5" />
                </Link>
                <Link to="/dashboard" className="p-2.5 rounded-xl text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200 hover:scale-105 relative">
                  <HiOutlineBell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </Link>

                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-all duration-200"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white text-sm font-semibold ring-2 ring-white/50 dark:ring-surface-700/50">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-surface-800 shadow-2xl border border-surface-200 dark:border-surface-700 overflow-hidden"
                      >
                        <div className="p-4 border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900/50">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-semibold">
                              {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm truncate">{user.name}</p>
                              <p className="text-xs text-surface-500 truncate">{user.email}</p>
                            </div>
                          </div>
                        </div>
                        <div className="p-2">
                          <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors">
                            <HiOutlineViewGrid className="w-4 h-4 text-surface-500" /> Dashboard
                          </Link>
                          <Link to="/profile" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors">
                            <HiOutlineUser className="w-4 h-4 text-surface-500" /> Profile
                          </Link>
                          <Link to="/bookings" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors">
                            <HiOutlineCalendar className="w-4 h-4 text-surface-500" /> My Bookings
                          </Link>
                          <Link to="/favorites" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors">
                            <HiOutlineHeart className="w-4 h-4 text-surface-500" /> Favorites
                          </Link>
                          {user.role === 'admin' && (
                            <Link to="/admin" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                              <HiOutlineShieldCheck className="w-4 h-4" /> Admin Panel
                            </Link>
                          )}
                        </div>
                        <div className="p-2 border-t border-surface-200 dark:border-surface-700">
                          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors">
                            <HiOutlineLogout className="w-4 h-4" /> Sign out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 rounded-xl text-sm font-medium text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                  Sign in
                </Link>
                <Link to="/signup" className="btn-gradient text-sm !py-2 !px-5 !rounded-xl">
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-xl text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800">
              {mobileOpen ? <HiOutlineX className="w-5 h-5" /> : <HiOutlineMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900"
          >
            <div className="p-4 space-y-1">
              {navLinks.map(({ path, label, icon: Icon }) => (
                <Link key={path} to={path} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive(path) ? 'bg-primary-500/10 text-primary-600' : 'hover:bg-surface-100 dark:hover:bg-surface-800'}`}>
                  <Icon className="w-5 h-5" /> {label}
                </Link>
              ))}

              {user ? (
                <>
                  <div className="h-px bg-surface-200 dark:bg-surface-700 my-2" />
                  <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                    <HiOutlineViewGrid className="w-5 h-5" /> Dashboard
                  </Link>
                  <Link to="/bookings" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                    <HiOutlineCalendar className="w-5 h-5" /> My Bookings
                  </Link>
                  <Link to="/favorites" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                    <HiOutlineHeart className="w-5 h-5" /> Favorites
                  </Link>
                  <Link to="/profile" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
                    <HiOutlineUser className="w-5 h-5" /> Profile
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                      <HiOutlineShieldCheck className="w-5 h-5" /> Admin Panel
                    </Link>
                  )}
                  <div className="h-px bg-surface-200 dark:bg-surface-700 my-2" />
                  <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors">
                    <HiOutlineLogout className="w-5 h-5" /> Sign out
                  </button>
                </>
              ) : (
                <>
                  <div className="h-px bg-surface-200 dark:bg-surface-700 my-2" />
                  <Link to="/login" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-surface-100 dark:hover:bg-surface-800">
                    Sign in
                  </Link>
                  <Link to="/signup" className="block text-center btn-gradient text-sm !py-3 !rounded-xl mt-1">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
