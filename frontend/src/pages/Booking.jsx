import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { hostelService, bookingService } from '../services/hostelService';
import toast from 'react-hot-toast';

const Booking = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [hostel, setHostel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const roomType = searchParams.get('room') || 'double';
  const [form, setForm] = useState({
    checkIn: '', checkOut: '', guests: 1, specialRequests: '',
  });

  useEffect(() => {
    hostelService.getOne(id).then(({ data }) => { setHostel(data.hostel); setLoading(false); })
      .catch(() => { toast.error('Hostel not found'); navigate('/search'); });
  }, [id]);

  const room = hostel?.roomTypes?.find((r) => r.type === roomType);
  const months = form.checkIn && form.checkOut ? Math.max(1, Math.ceil((new Date(form.checkOut) - new Date(form.checkIn)) / (1000 * 60 * 60 * 24 * 30))) : 1;
  const total = (room?.price || 0) * months;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.checkIn || !form.checkOut) { toast.error('Please select dates'); return; }
    setSubmitting(true);
    try {
      await bookingService.create({ hostelId: id, roomType, ...form });
      toast.success('Booking confirmed!');
      navigate('/bookings');
    } catch (err) { toast.error(err.response?.data?.message || 'Booking failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="min-h-screen pt-20 flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white mb-2">Confirm Booking</h1>
          <p className="text-surface-500 mb-8">Review your booking details and confirm</p>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-6">
              {/* Hostel info */}
              <div className="flex gap-4 p-4 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                <img src={hostel.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400'} alt={hostel.name} className="w-24 h-24 rounded-xl object-cover" />
                <div>
                  <h3 className="font-semibold text-lg">{hostel.name}</h3>
                  <p className="text-sm text-surface-500">{hostel.address?.city}, {hostel.address?.state}</p>
                  <p className="text-sm font-medium text-primary-600 capitalize mt-1">{roomType} Room — ₹{room?.price?.toLocaleString()}/mo</p>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Check-in Date</label>
                  <input type="date" required value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                    className="w-full p-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Check-out Date</label>
                  <input type="date" required value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                    className="w-full p-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Number of Guests</label>
                <select value={form.guests} onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })}
                  className="w-full p-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 outline-none">
                  {[1,2,3,4].map((n) => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Special Requests (Optional)</label>
                <textarea value={form.specialRequests} onChange={(e) => setForm({ ...form, specialRequests: e.target.value })} rows={3} placeholder="Any special requirements..."
                  className="w-full p-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 outline-none resize-none" />
              </div>

              <button type="submit" disabled={submitting} className="w-full btn-gradient !py-3.5 !rounded-xl text-lg">
                {submitting ? 'Processing...' : `Confirm Booking — ₹${total.toLocaleString()}`}
              </button>
            </form>

            {/* Price summary */}
            <div className="lg:col-span-2">
              <div className="sticky top-24 p-6 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                <h3 className="font-display font-semibold text-lg mb-4">Price Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-surface-500">Room ({roomType})</span><span>₹{room?.price?.toLocaleString()}/mo</span></div>
                  <div className="flex justify-between"><span className="text-surface-500">Duration</span><span>{months} month(s)</span></div>
                  <div className="flex justify-between"><span className="text-surface-500">Guests</span><span>{form.guests}</span></div>
                  <hr className="border-surface-200 dark:border-surface-700" />
                  <div className="flex justify-between font-bold text-lg"><span>Total</span><span className="text-primary-600">₹{total.toLocaleString()}</span></div>
                </div>
                <p className="text-xs text-surface-400 mt-4">* Payment is simulated for demo purposes.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Booking;
