import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { HiOutlineCheck, HiOutlineArrowLeft } from 'react-icons/hi';
import { hostelService, bookingService } from '../services';
import { Button, Card, Alert, Input } from '../components/common';
import { resolveHostelImage, handleImageError } from '../utils/media';
import toast from 'react-hot-toast';

const steps = ['Stay Details', 'Review & Confirm'];

const Booking = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [hostel, setHostel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const roomType = searchParams.get('room') || 'double';
  const [form, setForm] = useState({ checkIn: '', checkOut: '', guests: 1, specialRequests: '' });

  useEffect(() => {
    hostelService
      .getOne(id)
      .then(({ data }) => {
        setHostel(data.hostel);
        setLoading(false);
      })
      .catch(() => {
        toast.error('Hostel not found');
        navigate('/search');
      });
  }, [id, navigate]);

  const room = hostel?.roomTypes?.find((r) => r.type === roomType);
  const maxGuests = room?.capacity || 1;
  const months =
    form.checkIn && form.checkOut
      ? Math.max(
          1,
          Math.ceil((new Date(form.checkOut) - new Date(form.checkIn)) / (1000 * 60 * 60 * 24 * 30))
        )
      : 1;
  const total = (room?.price || 0) * months;

  const validateStep1 = () => {
    setErrorMsg('');
    if (!form.checkIn || !form.checkOut) {
      setErrorMsg('Please select both check-in and check-out dates.');
      return false;
    }
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    if (new Date(form.checkIn) < now) {
      setErrorMsg('Check-in date cannot be in the past.');
      return false;
    }
    if (new Date(form.checkOut) <= new Date(form.checkIn)) {
      setErrorMsg('Check-out date must be after check-in date.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep1()) setCurrentStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreed) {
      toast.error('Please accept the booking terms');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      await bookingService.create({ hostelId: id, roomType, ...form });
      toast.success('Booking confirmed!');
      navigate('/bookings');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Booking failed';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center bg-surface-50 dark:bg-surface-950">
        <div className="w-10 h-10 border-4 border-primary-600/20 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Link
          to={`/hostel/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-surface-600 dark:text-surface-300 hover:text-primary-600 mb-4"
        >
          <HiOutlineArrowLeft className="w-4 h-4" /> Back to {hostel?.name}
        </Link>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white mb-1.5">
          Confirm Your Booking
        </h1>
        <p className="text-sm text-surface-500 mb-8">
          Complete your stay dates and review the monthly calculation before confirming.
        </p>

        {/* Stepper */}
        <div className="flex items-center max-w-md mb-8">
          {steps.map((step, i) => (
            <div key={step} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    i <= currentStep
                      ? 'bg-primary-600 text-white'
                      : 'bg-surface-200 dark:bg-surface-800 text-surface-500'
                  }`}
                >
                  {i < currentStep ? <HiOutlineCheck className="w-4 h-4" /> : i + 1}
                </div>
                <span
                  className={`text-sm font-semibold ${
                    i <= currentStep ? 'text-surface-900 dark:text-white' : 'text-surface-400'
                  }`}
                >
                  {step}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`h-px flex-1 mx-4 ${
                    i < currentStep ? 'bg-primary-600' : 'bg-surface-300 dark:bg-surface-700'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <Card padding="p-4" className="flex items-center gap-4">
              <img
                src={resolveHostelImage(hostel?.images?.[0])}
                alt={hostel?.name}
                onError={handleImageError}
                className="w-24 h-20 rounded-xl object-cover shrink-0"
              />
              <div>
                <h2 className="font-display font-bold text-base text-surface-900 dark:text-white">
                  {hostel?.name}
                </h2>
                <p className="text-xs text-surface-500">
                  {hostel?.address?.street}, {hostel?.address?.city}
                </p>
                <p className="text-xs font-semibold text-primary-600 dark:text-primary-400 capitalize mt-1">
                  {roomType} Room · ₹{room?.price?.toLocaleString()}/month
                </p>
              </div>
            </Card>

            {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

            {currentStep === 0 ? (
              <Card className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Check-in Date"
                    type="date"
                    required
                    value={form.checkIn}
                    onChange={(e) => setForm({ ...form, checkIn: e.target.value })}
                  />
                  <Input
                    label="Check-out Date"
                    type="date"
                    required
                    value={form.checkOut}
                    onChange={(e) => setForm({ ...form, checkOut: e.target.value })}
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-guests"
                    className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5"
                  >
                    Number of Guests (Max {maxGuests})
                  </label>
                  <select
                    id="booking-guests"
                    value={form.guests}
                    onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm text-surface-900 dark:text-white focus:border-primary-600 focus:outline-none"
                  >
                    {Array.from({ length: maxGuests }, (_, idx) => idx + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-requests"
                    className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5"
                  >
                    Special Requests (Optional)
                  </label>
                  <textarea
                    id="booking-requests"
                    value={form.specialRequests}
                    onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
                    rows={3}
                    placeholder="Floor preference, arrival time, dietary notes..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm text-surface-900 dark:text-white focus:border-primary-600 focus:outline-none resize-none"
                  />
                </div>

                <Button size="lg" className="w-full" onClick={handleNext}>
                  Continue to Review
                </Button>
              </Card>
            ) : (
              <Card>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-3 text-sm">
                    <h3 className="font-display font-bold text-base text-surface-900 dark:text-white">
                      Reservation Summary
                    </h3>
                    <div className="flex justify-between py-1.5 border-b border-surface-100 dark:border-surface-800">
                      <span className="text-surface-500">Room Type</span>
                      <span className="capitalize font-semibold">{roomType}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-surface-100 dark:border-surface-800">
                      <span className="text-surface-500">Check-in</span>
                      <span className="font-semibold">{new Date(form.checkIn).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-surface-100 dark:border-surface-800">
                      <span className="text-surface-500">Check-out</span>
                      <span className="font-semibold">{new Date(form.checkOut).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-surface-100 dark:border-surface-800">
                      <span className="text-surface-500">Guests</span>
                      <span className="font-semibold">{form.guests}</span>
                    </div>
                    {form.specialRequests && (
                      <div className="flex justify-between py-1.5 gap-4">
                        <span className="text-surface-500">Requests</span>
                        <span className="font-medium text-right">{form.specialRequests}</span>
                      </div>
                    )}
                  </div>

                  <label className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-1 rounded border-surface-300"
                    />
                    <span className="text-xs text-surface-600 dark:text-surface-300 leading-relaxed">
                      I confirm the stay dates and agree to the hostel&apos;s house rules and cancellation terms.
                    </span>
                  </label>

                  <div className="flex gap-3">
                    <Button variant="outline" className="flex-1" onClick={() => setCurrentStep(0)}>
                      Back
                    </Button>
                    <Button
                      type="submit"
                      isLoading={submitting}
                      disabled={!agreed}
                      className="flex-1"
                    >
                      Confirm Booking (₹{total.toLocaleString()})
                    </Button>
                  </div>
                </form>
              </Card>
            )}
          </div>

          <div className="lg:col-span-2">
            <Card className="sticky top-24 space-y-4">
              <h3 className="font-display font-bold text-lg text-surface-900 dark:text-white">
                Price Breakdown
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-surface-500">Monthly Rate ({roomType})</span>
                  <span className="font-medium">₹{room?.price?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-surface-500">Billed Duration</span>
                  <span className="font-medium">{months} month(s)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-surface-500">Guests</span>
                  <span className="font-medium">{form.guests}</span>
                </div>
                <hr className="border-surface-200 dark:border-surface-800" />
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-surface-900 dark:text-white">Total Payable</span>
                  <span className="font-display text-2xl font-extrabold text-primary-600 dark:text-primary-400">
                    ₹{total.toLocaleString()}
                  </span>
                </div>
              </div>
              <Alert variant="info">
                Payment gateway integration is scheduled for a future phase; bookings currently confirm directly against live room inventory.
              </Alert>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Booking;
