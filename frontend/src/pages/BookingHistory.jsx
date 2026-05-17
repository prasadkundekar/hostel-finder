import { useState, useEffect } from 'react';
import { bookingService } from '../services/bookingService';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700', completed: 'bg-blue-100 text-blue-700',
};

const tabs = [
  { key: 'all', label: 'All' },
  { key: 'confirmed', label: 'Active' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'pending', label: 'Pending' },
];

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    bookingService.getMy().then(({ data }) => setBookings(data.bookings)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await bookingService.cancel(id);
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled', paymentStatus: 'refunded' } : b));
      toast.success('Booking cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const filtered = activeTab === 'all' ? bookings : bookings.filter(b => b.status === activeTab);
  const counts = { all: bookings.length, confirmed: bookings.filter(b => b.status === 'confirmed').length, completed: bookings.filter(b => b.status === 'completed').length, cancelled: bookings.filter(b => b.status === 'cancelled').length, pending: bookings.filter(b => b.status === 'pending').length };

  if (loading) return <div className="min-h-screen pt-20 flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white mb-2">My Bookings</h1>
          <p className="text-surface-500 mb-6">Track and manage all your hostel bookings</p>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            {tabs.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.key
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                    : 'bg-white dark:bg-surface-800 text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700 border border-surface-200 dark:border-surface-700'
                }`}>
                {tab.label}
                {counts[tab.key] > 0 && <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? 'bg-white/20' : 'bg-surface-200 dark:bg-surface-600'}`}>{counts[tab.key]}</span>}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="font-display text-xl font-semibold mb-2 text-surface-900 dark:text-white">No bookings found</h3>
              <p className="text-surface-500 mb-4">{activeTab === 'all' ? 'Start exploring hostels and make your first booking!' : `No ${activeTab} bookings.`}</p>
              {activeTab === 'all' && <Link to="/search" className="btn-gradient !py-2.5 !px-6 !rounded-xl">Find Hostels</Link>}
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map(b => (
                <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <img src={b.hostel?.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=300'} alt=""
                      className="w-full sm:w-32 h-24 rounded-xl object-cover" />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link to={`/hostel/${b.hostel?._id}`} className="font-semibold text-lg hover:text-primary-600 transition-colors text-surface-900 dark:text-white">{b.hostel?.name || 'Hostel'}</Link>
                          <p className="text-sm text-surface-500">{b.hostel?.address?.city}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize shrink-0 ${statusColors[b.status]}`}>{b.status}</span>
                      </div>
                      <div className="flex flex-wrap gap-4 mt-3 text-sm text-surface-600 dark:text-surface-300">
                        <div><span className="text-surface-400">Room: </span><span className="capitalize font-medium">{b.roomType}</span></div>
                        <div><span className="text-surface-400">Check-in: </span>{new Date(b.checkIn).toLocaleDateString()}</div>
                        <div><span className="text-surface-400">Check-out: </span>{new Date(b.checkOut).toLocaleDateString()}</div>
                        <div><span className="text-surface-400">Total: </span><span className="font-semibold text-primary-600">₹{b.totalPrice?.toLocaleString()}</span></div>
                      </div>
                      {b.status === 'confirmed' && (
                        <button onClick={() => handleCancel(b._id)} className="mt-3 px-4 py-1.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 transition-colors">
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default BookingHistory;
