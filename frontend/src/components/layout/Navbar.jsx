import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineHeart,
  HiOutlineBell,
  HiOutlineUser,
  HiOutlineMoon,
  HiOutlineSun,
  HiOutlineLogout,
  HiOutlineHome,
  HiOutlineSearch,
  HiOutlineViewGrid,
  HiOutlineCalendar,
  HiOutlineShieldCheck,
  HiOutlineScale,
  HiOutlineOfficeBuilding,
} from 'react-icons/hi';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/useTheme';
import { notificationService } from '../../services/notificationService';
import { useCompareIds } from '../../utils/compareStorage';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const compareIds = useCompareIds();
  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);

  const isActive = (path) => location.pathname === path;

  const comparePath =
    compareIds.length >= 2 ? `/compare?ids=${compareIds.join(',')}` : '/compare';

  const navLinks = [
    { path: '/', label: 'Home', icon: HiOutlineHome },
    { path: '/search', label: 'Explore Hostels', icon: HiOutlineSearch },
    {
      path: comparePath,
      matchPath: '/compare',
      label: 'Compare',
      icon: HiOutlineScale,
      badge: compareIds.length > 0 ? compareIds.length : null,
    },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    if (profileOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    notificationService
      .getMy()
      .then(({ data }) => {
        if (active) {
          setUnreadCount(data.notifications?.filter((n) => !n.read).length || 0);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, location.pathname]);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 bg-white/95 dark:bg-surface-900/95 backdrop-blur-md border-b ${
        scrolled
          ? 'border-surface-200 dark:border-surface-800 shadow-xs'
          : 'border-surface-200/70 dark:border-surface-800/70'
      }`}
    >
      <nav aria-label="Main navigation" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link
            to="/"
            onClick={() => {
              setMobileOpen(false);
              setProfileOpen(false);
            }}
            className="flex items-center gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white shadow-xs">
              <HiOutlineOfficeBuilding className="w-5 h-5" />
            </div>
            <span className="font-display text-lg font-extrabold tracking-tight text-surface-900 dark:text-white">
              Hostel<span className="text-primary-600 dark:text-primary-400">Hub</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ path, matchPath, label, badge }) => {
              const active = isActive(matchPath || path);
              return (
                <Link
                  key={label}
                  to={path}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                      : 'text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800'
                  }`}
                >
                  {label}
                  {badge && (
                    <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-primary-600 text-white leading-none">
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
            </button>

            {user ? (
              <>
                <Link
                  to="/favorites"
                  aria-label="Saved hostels"
                  className="p-2 rounded-lg text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                >
                  <HiOutlineHeart className="w-5 h-5" />
                </Link>
                <Link
                  to="/dashboard"
                  aria-label="Notifications and dashboard"
                  className="p-2 rounded-lg text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors relative"
                >
                  <HiOutlineBell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                  )}
                </Link>

                {/* User Menu */}
                <div className="relative" ref={profileRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen(!profileOpen)}
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 p-1 pr-2.5 rounded-full border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden sm:inline text-xs font-semibold text-surface-700 dark:text-surface-200 max-w-24 truncate">
                      {user.name?.split(' ')[0]}
                    </span>
                  </button>

                  {profileOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-surface-900 shadow-xl border border-surface-200 dark:border-surface-800 overflow-hidden"
                    >
                      <div className="p-4 border-b border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-800/50">
                        <p className="font-semibold text-sm text-surface-900 dark:text-white truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-surface-500 truncate">{user.email}</p>
                        <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300">
                          {user.role}
                        </span>
                      </div>
                      <div className="p-1.5" onClick={() => setProfileOpen(false)}>
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                        >
                          <HiOutlineViewGrid className="w-4 h-4 text-surface-500" /> Dashboard
                        </Link>
                        <Link
                          to="/bookings"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                        >
                          <HiOutlineCalendar className="w-4 h-4 text-surface-500" /> My Bookings
                        </Link>
                        <Link
                          to="/favorites"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                        >
                          <HiOutlineHeart className="w-4 h-4 text-surface-500" /> Favorites
                        </Link>
                        <Link
                          to="/profile"
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                        >
                          <HiOutlineUser className="w-4 h-4 text-surface-500" /> Profile Settings
                        </Link>
                        {user.role === 'admin' && (
                          <Link
                            to="/admin"
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                          >
                            <HiOutlineShieldCheck className="w-4 h-4" /> Admin Panel
                          </Link>
                        )}
                      </div>
                      <div className="p-1.5 border-t border-surface-200 dark:border-surface-800">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full"
                        >
                          <HiOutlineLogout className="w-4 h-4" /> Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2 ml-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-primary-600 text-white hover:bg-primary-700 transition-colors shadow-xs"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="md:hidden p-2 rounded-lg text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
            >
              {mobileOpen ? <HiOutlineX className="w-5 h-5" /> : <HiOutlineMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
          <div className="p-4 space-y-1" onClick={() => setMobileOpen(false)}>
            {navLinks.map(({ path, matchPath, label, icon: Icon, badge }) => (
              <Link
                key={label}
                to={path}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  isActive(matchPath || path)
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                    : 'text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  {label}
                </span>
                {badge && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-primary-600 text-white">
                    {badge}
                  </span>
                )}
              </Link>
            ))}

            {user ? (
              <>
                <div className="h-px bg-surface-200 dark:bg-surface-800 my-2" />
                <Link
                  to="/dashboard"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                >
                  <HiOutlineViewGrid className="w-5 h-5" /> Dashboard
                </Link>
                <Link
                  to="/bookings"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                >
                  <HiOutlineCalendar className="w-5 h-5" /> My Bookings
                </Link>
                <Link
                  to="/favorites"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                >
                  <HiOutlineHeart className="w-5 h-5" /> Favorites
                </Link>
                <Link
                  to="/profile"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-surface-700 dark:text-surface-200 hover:bg-surface-100 dark:hover:bg-surface-800"
                >
                  <HiOutlineUser className="w-5 h-5" /> Profile
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                  >
                    <HiOutlineShieldCheck className="w-5 h-5" /> Admin Panel
                  </Link>
                )}
                <div className="h-px bg-surface-200 dark:bg-surface-800 my-2" />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full"
                >
                  <HiOutlineLogout className="w-5 h-5" /> Sign out
                </button>
              </>
            ) : (
              <>
                <div className="h-px bg-surface-200 dark:bg-surface-800 my-2" />
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    to="/login"
                    className="text-center px-4 py-2.5 rounded-xl text-sm font-semibold border border-surface-300 dark:border-surface-700 text-surface-800 dark:text-surface-100"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-primary-600 text-white"
                  >
                    Get Started
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
