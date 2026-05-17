import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineHome, HiOutlineHeart, HiOutlineCalendar, HiOutlineBell, HiOutlineArrowRight, HiOutlineSearch } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { bookingService, favoriteService, notificationService, userService } from '../services/hostelService';

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const Dashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [bRes, fRes, nRes, rvRes] = await Promise.all([
        bookingService.getMy(), favoriteService.getMy(),
        notificationService.getMy(), userService.getRecentlyViewed(),
      ]);
      setBookings(bRes.data.bookings);
      setFavorites(fRes.data.favorites);
      setNotifications(nRes.data.notifications);
      setRecentlyViewed(rvRes.data.recentlyViewed);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const statItems = [
    { label: 'Active Bookings', value: bookings.filter(b => b.status === 'confirmed').length, icon: HiOutlineCalendar, color: 'from-primary-500 to-primary-600' },
    { label: 'Saved Hostels', value: favorites.length, icon: HiOutlineHeart, color: 'from-pink-500 to-rose-500' },
    { label: 'Total Bookings', value: bookings.length, icon: HiOutlineHome, color: 'from-secondary-500 to-cyan-500' },
    { label: 'Unread Alerts', value: notifications.filter(n => !n.read).length, icon: HiOutlineBell, color: 'from-accent-500 to-amber-500' },
  ];

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700', completed: 'bg-blue-100 text-blue-700',
  };

  if (loading) return <div className="min-h-screen pt-20 flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white">
            {getGreeting()}, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-surface-500 mt-1">Here's what's happening with your hostel journey</p>
        </motion.div>

        {/* Quick Search */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-8">
          <Link to="/search" className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:border-primary-300 dark:hover:border-primary-700 transition-colors group">
            <HiOutlineSearch className="w-5 h-5 text-surface-400 group-hover:text-primary-500 transition-colors" />
            <span className="text-surface-400 group-hover:text-surface-500 transition-colors">Search for hostels...</span>
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statItems.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
              className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 card-hover">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-surface-500 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-surface-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Bookings */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold text-surface-900 dark:text-white">Recent Bookings</h2>
              <Link to="/bookings" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">View all <HiOutlineArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="space-y-3">
              {bookings.slice(0, 5).map((b) => (
                <motion.div key={b._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
                  <img src={b.hostel?.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=200'} alt=""
                    className="w-16 h-16 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-sm truncate text-surface-900 dark:text-white">{b.hostel?.name || 'Hostel'}</h4>
                    <p className="text-xs text-surface-500">{new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[b.status]}`}>{b.status}</span>
                  <span className="font-semibold text-sm text-primary-600 hidden sm:block">₹{b.totalPrice?.toLocaleString()}</span>
                </motion.div>
              ))}
              {bookings.length === 0 && (
                <div className="text-center py-12 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                  <div className="text-4xl mb-3">📋</div>
                  <p className="text-surface-500">No bookings yet.</p>
                  <Link to="/search" className="text-primary-600 text-sm font-medium mt-2 inline-block">Find a hostel →</Link>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
              <h3 className="font-display font-semibold mb-3 text-surface-900 dark:text-white">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Find Hostel', path: '/search', icon: '🔍' },
                  { label: 'Favorites', path: '/favorites', icon: '❤️' },
                  { label: 'Bookings', path: '/bookings', icon: '📋' },
                  { label: 'Profile', path: '/profile', icon: '👤' },
                ].map((a) => (
                  <Link key={a.label} to={a.path} className="p-3 rounded-xl bg-surface-50 dark:bg-surface-700/50 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors text-center text-sm">
                    <div className="text-2xl mb-1">{a.icon}</div>
                    <span className="text-xs font-medium text-surface-700 dark:text-surface-300">{a.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Notifications */}
            <div className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
              <h3 className="font-display font-semibold mb-3 text-surface-900 dark:text-white">Notifications</h3>
              <div className="space-y-3">
                {notifications.slice(0, 4).map((n) => (
                  <div key={n._id} className={`p-3 rounded-lg text-sm ${n.read ? 'bg-surface-50 dark:bg-surface-700/30' : 'bg-primary-50 dark:bg-primary-900/20 border-l-3 border-primary-500'}`}>
                    <p className="font-medium text-xs text-surface-900 dark:text-white">{n.title}</p>
                    <p className="text-xs text-surface-500 mt-0.5">{n.message}</p>
                  </div>
                ))}
                {notifications.length === 0 && <p className="text-sm text-surface-500 text-center py-4">No notifications</p>}
              </div>
            </div>

            {/* Recently Viewed */}
            {recentlyViewed.length > 0 && (
              <div className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                <h3 className="font-display font-semibold mb-3 text-surface-900 dark:text-white">Recently Viewed</h3>
                <div className="space-y-2">
                  {recentlyViewed.slice(0, 4).map((rv) => (
                    <Link key={rv.hostel?._id} to={`/hostel/${rv.hostel?._id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-700/50 transition-colors">
                      <img src={rv.hostel?.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=100'} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate text-surface-900 dark:text-white">{rv.hostel?.name}</p>
                        <p className="text-xs text-surface-500">{rv.hostel?.address?.city}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
