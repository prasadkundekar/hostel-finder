import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineCheck } from 'react-icons/hi';
import { hostelService } from '../services';
import { bookingService } from '../services';
import toast from 'react-hot-toast';

const steps = ['Select Details', 'Review & Confirm'];

const Booking = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [hostel, setHostel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [agreed, setAgreed] = useState(false);

  const roomType = searchParams.get('room') || 'double';
  const [form, setForm] = useState({ checkIn: '', checkOut: '', guests: 1, specialRequests: '' });

  useEffect(() => {
    hostelService.getOne(id).then(({ data }) => { setHostel(data.hostel); setLoading(false); })
      .catch(() => { toast.error('Hostel not found'); navigate('/search'); });
  }, [id]);

  const room = hostel?.roomTypes?.find(r => r.type === roomType);
  const months = form.checkIn && form.checkOut ? Math.max(1, Math.ceil((new Date(form.checkOut) - new Date(form.checkIn)) / (1000 * 60 * 60 * 24 * 30))) : 1;
  const total = (room?.price || 0) * months;

  const validateStep1 = () => {
    if (!form.checkIn || !form.checkOut) { toast.error('Please select dates'); return false; }
    const now = new Date(); now.setHours(0, 0, 0, 0);
    if (new Date(form.checkIn) < now) { toast.error('Check-in must be in the future'); return false; }
    if (new Date(form.checkOut) <= new Date(form.checkIn)) { toast.error('Check-out must be after check-in'); return false; }
    return true;
  };

  const handleNext = () => { if (validateStep1()) setCurrentStep(1); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreed) { toast.error('Please accept the terms'); return; }
    setSubmitting(true);
    try {
      await bookingService.create({ hostelId: id, roomType, ...form });
      toast.success('Booking confirmed! 🎉');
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

          {/* Steps Indicator */}
          <div className="flex items-center justify-center gap-0 mb-10 max-w-md mx-auto">
            {steps.map((step, i) => (
              <div key={step} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    i <= currentStep ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' : 'bg-surface-200 dark:bg-surface-700 text-surface-500'
                  }`}>
                    {i < currentStep ? <HiOutlineCheck className="w-5 h-5" /> : i + 1}
                  </div>
                  <span className={`text-xs mt-2 font-medium ${i <= currentStep ? 'text-primary-600 dark:text-primary-400' : 'text-surface-400'}`}>{step}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`h-0.5 w-full mx-2 rounded ${i < currentStep ? 'bg-primary-500' : 'bg-surface-200 dark:bg-surface-700'}`} />
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3 space-y-6">
              {/* Hostel info */}
              <div className="flex gap-4 p-4 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                <img src={hostel.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400'} alt={hostel.name} className="w-24 h-24 rounded-xl object-cover" />
                <div>
                  <h3 className="font-semibold text-lg text-surface-900 dark:text-white">{hostel.name}</h3>
                  <p className="text-sm text-surface-500">{hostel.address?.city}, {hostel.address?.state}</p>
                  <p className="text-sm font-medium text-primary-600 capitalize mt-1">{roomType} Room — ₹{room?.price?.toLocaleString()}/mo</p>
                </div>
              </div>

              {currentStep === 0 ? (
                /* Step 1: Details */
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Check-in Date</label>
                      <input type="date" required value={form.checkIn} onChange={e => setForm({ ...form, checkIn: e.target.value })}
                        className="w-full p-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Check-out Date</label>
                      <input type="date" required value={form.checkOut} onChange={e => setForm({ ...form, checkOut: e.target.value })}
                        className="w-full p-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Number of Guests</label>
                    <select value={form.guests} onChange={e => setForm({ ...form, guests: Number(e.target.value) })}
                      className="w-full p-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-white outline-none">
                      {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Special Requests (Optional)</label>
                    <textarea value={form.specialRequests} onChange={e => setForm({ ...form, specialRequests: e.target.value })} rows={3}
                      placeholder="Any special requirements..."
                      className="w-full p-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-white outline-none resize-none" />
                  </div>
                  <button onClick={handleNext} className="w-full btn-gradient !py-3.5 !rounded-xl text-lg">Continue to Review</button>
                </div>
              ) : (
                /* Step 2: Review & Confirm */
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="p-5 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 space-y-3 text-sm">
                    <h3 className="font-semibold text-base text-surface-900 dark:text-white mb-2">Booking Summary</h3>
                    <div className="flex justify-between"><span className="text-surface-500">Room Type</span><span className="capitalize font-medium text-surface-900 dark:text-white">{roomType}</span></div>
                    <div className="flex justify-between"><span className="text-surface-500">Check-in</span><span className="font-medium text-surface-900 dark:text-white">{new Date(form.checkIn).toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-surface-500">Check-out</span><span className="font-medium text-surface-900 dark:text-white">{new Date(form.checkOut).toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-surface-500">Guests</span><span className="font-medium text-surface-900 dark:text-white">{form.guests}</span></div>
                    {form.specialRequests && <div className="flex justify-between"><span className="text-surface-500">Requests</span><span className="font-medium text-surface-900 dark:text-white truncate max-w-[200px]">{form.specialRequests}</span></div>}
                  </div>

                  <label className="flex items-start gap-3 p-4 rounded-xl bg-surface-50 dark:bg-surface-700/30 border border-surface-200 dark:border-surface-700 cursor-pointer">
                    <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-0.5 rounded border-surface-300" />
                    <span className="text-sm text-surface-600 dark:text-surface-300">I agree to the <span className="text-primary-600 font-medium">terms & conditions</span> and the hostel's cancellation policy.</span>
                  </label>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setCurrentStep(0)} className="btn-outline !py-3 !px-6 !rounded-xl flex-1">← Back</button>
                    <button type="submit" disabled={submitting || !agreed} className="btn-gradient !py-3.5 !rounded-xl flex-1 disabled:opacity-50 text-lg">
                      {submitting ? 'Processing...' : `Pay ₹${total.toLocaleString()}`}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Price summary */}
            <div className="lg:col-span-2">
              <div className="sticky top-24 p-6 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 shadow-lg">
                <h3 className="font-display font-semibold text-lg mb-4 text-surface-900 dark:text-white">Price Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-surface-500">Room ({roomType})</span><span className="text-surface-900 dark:text-white">₹{room?.price?.toLocaleString()}/mo</span></div>
                  <div className="flex justify-between"><span className="text-surface-500">Duration</span><span className="text-surface-900 dark:text-white">{months} month(s)</span></div>
                  <div className="flex justify-between"><span className="text-surface-500">Guests</span><span className="text-surface-900 dark:text-white">{form.guests}</span></div>
                  <hr className="border-surface-200 dark:border-surface-700" />
                  <div className="flex justify-between font-bold text-lg"><span className="text-surface-900 dark:text-white">Total</span><span className="text-primary-600">₹{total.toLocaleString()}</span></div>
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
