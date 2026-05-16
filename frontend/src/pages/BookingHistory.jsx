import { useState, useEffect } from 'react';
import { bookingService } from '../services/hostelService';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700', completed: 'bg-blue-100 text-blue-700',
};

const BookingHistory = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { bookingService.getMy().then(({ data }) => setBookings(data.bookings)).catch(console.error).finally(() => setLoading(false)); }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await bookingService.cancel(id);
      setBookings((prev) => prev.map((b) => b._id === id ? { ...b, status: 'cancelled', paymentStatus: 'refunded' } : b));
      toast.success('Booking cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="min-h-screen pt-20 flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white mb-2">My Bookings</h1>
          <p className="text-surface-500 mb-8">Track and manage all your hostel bookings</p>

          {bookings.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="font-display text-xl font-semibold mb-2">No bookings yet</h3>
              <p className="text-surface-500 mb-4">Start exploring hostels and make your first booking!</p>
              <Link to="/search" className="btn-gradient !py-2.5 !px-6 !rounded-xl">Find Hostels</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div key={b._id} className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <img src={b.hostel?.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=300'} alt=""
                      className="w-full sm:w-32 h-24 rounded-xl object-cover" />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <Link to={`/hostel/${b.hostel?._id}`} className="font-semibold text-lg hover:text-primary-600 transition-colors">{b.hostel?.name || 'Hostel'}</Link>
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
                        <button onClick={() => handleCancel(b._id)} className="mt-3 px-4 py-1.5 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 transition-colors">
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default BookingHistory;
