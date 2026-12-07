import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  HiOutlineHome,
  HiOutlineHeart,
  HiOutlineCalendar,
  HiOutlineBell,
  HiOutlineArrowRight,
  HiOutlineSearch,
  HiOutlineUser,
  HiOutlineShieldCheck,
  HiOutlineCheck,
} from 'react-icons/hi';
import { useAuth } from '../hooks/useAuth';
import { authService, bookingService, favoriteService, notificationService, userService } from '../services';
import { Card, Badge, EmptyState, Alert, Button } from '../components/common';
import { resolveHostelImage, handleImageError } from '../utils/media';
import toast from 'react-hot-toast';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const statusVariants = {
  pending: 'warning',
  confirmed: 'success',
  cancelled: 'danger',
  completed: 'info',
};

const Dashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resendingVerify, setResendingVerify] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      bookingService.getMy(),
      favoriteService.getMy(),
      notificationService.getMy(),
      userService.getRecentlyViewed(),
    ])
      .then(([bRes, fRes, nRes, rvRes]) => {
        if (!active) return;
        setBookings(bRes.data.bookings || []);
        setFavorites(fRes.data.favorites || []);
        setNotifications(nRes.data.notifications || []);
        setRecentlyViewed(rvRes.data.recentlyViewed || []);
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    } catch {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to update notifications');
    }
  };

  const handleResendVerification = async () => {
    setResendingVerify(true);
    try {
      const { data } = await authService.resendVerification();
      toast.success(data.message || 'Verification link sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to resend verification');
    } finally {
      setResendingVerify(false);
    }
  };

  const statItems = [
    {
      label: 'Active Bookings',
      value: bookings.filter((b) => b.status === 'confirmed').length,
      icon: HiOutlineCalendar,
      tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    },
    {
      label: 'Saved Hostels',
      value: favorites.length,
      icon: HiOutlineHeart,
      tone: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400',
    },
    {
      label: 'Total Bookings',
      value: bookings.length,
      icon: HiOutlineHome,
      tone: 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400',
    },
    {
      label: 'Unread Alerts',
      value: notifications.filter((n) => !n.read).length,
      icon: HiOutlineBell,
      tone: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="h-10 w-64 skeleton rounded-xl" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 skeleton rounded-2xl" />
            ))}
          </div>
          <div className="h-64 skeleton rounded-2xl" />
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen pt-20 pb-16 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
              {getGreeting()}, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
              Track your hostel reservations, saved properties, and account alerts.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {user?.role === 'admin' && (
              <Link to="/admin">
                <Button variant="outline" size="sm">
                  <HiOutlineShieldCheck className="w-4 h-4" />
                  Admin Panel
                </Button>
              </Link>
            )}
            <Link to="/search">
              <Button size="sm">
                <HiOutlineSearch className="w-4 h-4" />
                Explore Hostels
              </Button>
            </Link>
          </div>
        </div>

        {/* Email Verification Banner */}
        {user && user.isEmailVerified === false && (
          <Alert variant="info" title="Verify your email address" className="mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>Check your inbox for the verification link sent to <strong>{user.email}</strong>.</span>
              <Button size="sm" variant="outline" isLoading={resendingVerify} onClick={handleResendVerification}>
                Resend Verification Link
              </Button>
            </div>
          </Alert>
        )}

        {/* Owner Application Status Banner */}
        {user?.ownerStatus === 'pending' && (
          <Alert variant="warning" title="Owner application under review" className="mb-6">
            Your property owner application for <strong>{user.ownerApplication?.businessName}</strong> is pending administrator verification.
          </Alert>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statItems.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} padding="p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-surface-500 dark:text-surface-400 mb-1">
                      {stat.label}
                    </p>
                    <p className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${stat.tone}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Bookings */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-surface-900 dark:text-white">
                Recent Bookings
              </h2>
              <Link
                to="/bookings"
                className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1"
              >
                View all <HiOutlineArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {bookings.length === 0 ? (
              <EmptyState
                icon={HiOutlineCalendar}
                title="No bookings yet"
                description="Once you reserve a hostel room, your upcoming and past stays will appear here."
                actionLabel="Find a Hostel"
                actionPath="/search"
              />
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 5).map((b) => (
                  <Card key={b._id} padding="p-4" hover className="flex items-center gap-4">
                    <img
                      src={resolveHostelImage(b.hostel?.images?.[0])}
                      alt={b.hostel?.name || 'Hostel'}
                      onError={handleImageError}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={b.hostel?._id ? `/hostel/${b.hostel._id}` : '/bookings'}
                        className="font-semibold text-sm text-surface-900 dark:text-white hover:text-primary-600 truncate block"
                      >
                        {b.hostel?.name || 'Hostel'}
                      </Link>
                      <p className="text-xs text-surface-500 mt-0.5">
                        {new Date(b.checkIn).toLocaleDateString()} – {new Date(b.checkOut).toLocaleDateString()} ·{' '}
                        <span className="capitalize">{b.roomType}</span>
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 shrink-0">
                      <Badge variant={statusVariants[b.status] || 'secondary'} size="sm" className="capitalize">
                        {b.status}
                      </Badge>
                      <span className="font-display font-bold text-sm text-surface-900 dark:text-white">
                        ₹{b.totalPrice?.toLocaleString()}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Quick Links */}
            <Card padding="p-5">
              <h2 className="font-display font-bold text-base text-surface-900 dark:text-white mb-3">
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Explore', path: '/search', icon: HiOutlineSearch },
                  { label: 'Favorites', path: '/favorites', icon: HiOutlineHeart },
                  { label: 'Bookings', path: '/bookings', icon: HiOutlineCalendar },
                  { label: 'Profile', path: '/profile', icon: HiOutlineUser },
                ].map((a) => {
                  const Icon = a.icon;
                  return (
                    <Link
                      key={a.label}
                      to={a.path}
                      className="flex flex-col items-center gap-1.5 p-3.5 rounded-xl bg-surface-50 dark:bg-surface-800/70 hover:bg-surface-100 dark:hover:bg-surface-800 border border-surface-200/70 dark:border-surface-700 transition-colors"
                    >
                      <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                      <span className="text-xs font-semibold text-surface-700 dark:text-surface-200">
                        {a.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </Card>

            {/* Notifications */}
            <Card padding="p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display font-bold text-base text-surface-900 dark:text-white">
                  Notifications
                </h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {notifications.slice(0, 5).map((n) => (
                  <div
                    key={n._id}
                    className={`p-3 rounded-xl border text-xs ${
                      n.read
                        ? 'bg-surface-50 dark:bg-surface-800/40 border-surface-200/70 dark:border-surface-800'
                        : 'bg-primary-50/70 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-surface-900 dark:text-white">{n.title}</p>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(n._id)}
                          aria-label="Mark notification as read"
                          className="text-primary-600 hover:text-primary-700 shrink-0"
                        >
                          <HiOutlineCheck className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-surface-600 dark:text-surface-400 mt-0.5">{n.message}</p>
                  </div>
                ))}
                {notifications.length === 0 && (
                  <p className="text-xs text-surface-500 text-center py-4">No notifications yet</p>
                )}
              </div>
            </Card>

            {/* Recently Viewed */}
            {recentlyViewed.length > 0 && (
              <Card padding="p-5">
                <h2 className="font-display font-bold text-base text-surface-900 dark:text-white mb-3">
                  Recently Viewed
                </h2>
                <div className="space-y-2">
                  {recentlyViewed.slice(0, 4).map((rv) => (
                    <Link
                      key={rv.hostel?._id}
                      to={`/hostel/${rv.hostel?._id}`}
                      className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
                    >
                      <img
                        src={resolveHostelImage(rv.hostel?.images?.[0])}
                        alt={rv.hostel?.name}
                        onError={handleImageError}
                        className="w-11 h-11 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold truncate text-surface-900 dark:text-white">
                          {rv.hostel?.name}
                        </p>
                        <p className="text-xs text-surface-500">{rv.hostel?.address?.city}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
