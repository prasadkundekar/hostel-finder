import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineStar, HiOutlineLocationMarker, HiOutlineHeart, HiHeart, HiOutlinePhone, HiOutlineMail, HiOutlineShieldCheck, HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi';
import { hostelService, reviewService, favoriteService, userService } from '../services/hostelService';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const amenityLabels = {
  wifi: { icon: '📶', label: 'WiFi' }, ac: { icon: '❄️', label: 'AC' }, food: { icon: '🍽️', label: 'Meals' },
  laundry: { icon: '👕', label: 'Laundry' }, parking: { icon: '🅿️', label: 'Parking' }, gym: { icon: '💪', label: 'Gym' },
  library: { icon: '📚', label: 'Library' }, cctv: { icon: '📹', label: 'CCTV' }, power_backup: { icon: '🔋', label: 'Power Backup' },
  hot_water: { icon: '🚿', label: 'Hot Water' }, study_room: { icon: '📖', label: 'Study Room' },
  attached_bathroom: { icon: '🛁', label: 'Attached Bath' }, tv: { icon: '📺', label: 'TV' },
  refrigerator: { icon: '🧊', label: 'Fridge' }, water_purifier: { icon: '💧', label: 'RO Water' }, medical: { icon: '🏥', label: 'Medical' },
};

const HostelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hostel, setHostel] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [isFav, setIsFav] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  useEffect(() => { loadData(); }, [id]);

  const loadData = async () => {
    try {
      const [hostelRes, reviewRes] = await Promise.all([
        hostelService.getOne(id),
        reviewService.getForHostel(id),
      ]);
      setHostel(hostelRes.data.hostel);
      setReviews(reviewRes.data.reviews);
      if (hostelRes.data.hostel.roomTypes?.length) setSelectedRoom(hostelRes.data.hostel.roomTypes[0]);

      if (user) {
        try {
          const favRes = await favoriteService.check(id);
          setIsFav(favRes.data.isFavorited);
          userService.addRecentlyViewed(id);
        } catch {}
      }
    } catch { toast.error('Failed to load hostel'); navigate('/search'); }
    finally { setLoading(false); }
  };

  const handleFavorite = async () => {
    if (!user) { toast.error('Please login'); return; }
    try {
      const { data } = await favoriteService.toggle(id);
      setIsFav(data.isFavorited);
      toast.success(data.message);
    } catch { toast.error('Failed'); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login'); return; }
    setSubmitting(true);
    try {
      const { data } = await reviewService.create(id, reviewForm);
      setReviews([data.review, ...reviews]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review submitted!');
      loadData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleBook = () => {
    if (!user) { toast.error('Please login to book'); navigate('/login'); return; }
    if (!selectedRoom) { toast.error('Select a room type'); return; }
    navigate(`/book/${id}?room=${selectedRoom.type}`);
  };

  if (loading) return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
    </div>
  );

  if (!hostel) return null;

  const typeColors = { boys: 'text-blue-600 bg-blue-50', girls: 'text-pink-600 bg-pink-50', coed: 'text-purple-600 bg-purple-50' };

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Image Gallery */}
        <div className="relative rounded-2xl overflow-hidden mb-8 aspect-[16/7] bg-surface-200 dark:bg-surface-800">
          <img src={hostel.images?.[imgIdx] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200'} alt={hostel.name}
            className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200'; }} />
          {hostel.images?.length > 1 && (
            <>
              <button onClick={() => setImgIdx((p) => (p === 0 ? hostel.images.length - 1 : p - 1))}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-lg"><HiOutlineChevronLeft className="w-5 h-5" /></button>
              <button onClick={() => setImgIdx((p) => (p === hostel.images.length - 1 ? 0 : p + 1))}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white shadow-lg"><HiOutlineChevronRight className="w-5 h-5" /></button>
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {hostel.images.map((_, i) => (
                  <button key={i} onClick={() => setImgIdx(i)} className={`w-2.5 h-2.5 rounded-full transition-all ${i === imgIdx ? 'bg-white w-6' : 'bg-white/60'}`} />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${typeColors[hostel.type]}`}>{hostel.type}</span>
                {hostel.isVerified && <span className="flex items-center gap-1 px-3 py-1 rounded-full bg-green-50 text-green-600 text-xs font-semibold"><HiOutlineShieldCheck className="w-3.5 h-3.5" /> Verified</span>}
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white mb-2">{hostel.name}</h1>
                  <div className="flex items-center gap-1 text-surface-500"><HiOutlineLocationMarker className="w-4 h-4" /> {hostel.address?.street}, {hostel.address?.city}, {hostel.address?.state}</div>
                </div>
                <button onClick={handleFavorite} className="p-3 rounded-xl border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
                  {isFav ? <HiHeart className="w-6 h-6 text-red-500" /> : <HiOutlineHeart className="w-6 h-6" />}
                </button>
              </div>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-1"><HiOutlineStar className="w-5 h-5 text-accent-500 fill-accent-500" /><span className="font-semibold">{hostel.rating?.toFixed(1)}</span><span className="text-surface-500 text-sm">({hostel.reviewCount} reviews)</span></div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="font-display text-xl font-semibold mb-3 text-surface-900 dark:text-white">About</h2>
              <p className="text-surface-600 dark:text-surface-300 leading-relaxed">{hostel.description}</p>
            </div>

            {/* Amenities */}
            <div>
              <h2 className="font-display text-xl font-semibold mb-4 text-surface-900 dark:text-white">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {hostel.amenities?.map((a) => (
                  <div key={a} className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                    <span className="text-xl">{amenityLabels[a]?.icon || '•'}</span>
                    <span className="text-sm font-medium capitalize">{amenityLabels[a]?.label || a.replace('_', ' ')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Room Types */}
            <div>
              <h2 className="font-display text-xl font-semibold mb-4 text-surface-900 dark:text-white">Room Types</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {hostel.roomTypes?.map((room) => (
                  <button key={room.type} onClick={() => setSelectedRoom(room)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${selectedRoom?.type === room.type ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 hover:border-primary-300'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold capitalize">{room.type} Room</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${room.available > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {room.available > 0 ? `${room.available} available` : 'Full'}
                      </span>
                    </div>
                    <div className="text-2xl font-bold text-primary-600">₹{room.price.toLocaleString()}<span className="text-sm font-normal text-surface-500">/mo</span></div>
                    <div className="text-xs text-surface-500 mt-1">Capacity: {room.capacity} person(s)</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Rules */}
            {hostel.rules?.length > 0 && (
              <div>
                <h2 className="font-display text-xl font-semibold mb-3 text-surface-900 dark:text-white">House Rules</h2>
                <ul className="space-y-2">
                  {hostel.rules.map((rule, i) => (
                    <li key={i} className="flex items-start gap-2 text-surface-600 dark:text-surface-300 text-sm"><span className="text-primary-500 mt-0.5">•</span>{rule}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reviews */}
            <div>
              <h2 className="font-display text-xl font-semibold mb-4 text-surface-900 dark:text-white">Reviews ({reviews.length})</h2>
              {user && (
                <form onSubmit={handleReview} className="mb-6 p-4 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-medium">Your Rating:</span>
                    {[1,2,3,4,5].map((s) => (
                      <button type="button" key={s} onClick={() => setReviewForm({ ...reviewForm, rating: s })}
                        className={`text-xl ${s <= reviewForm.rating ? 'text-accent-500' : 'text-surface-300'}`}>★</button>
                    ))}
                  </div>
                  <input value={reviewForm.title} onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })} placeholder="Review title (optional)"
                    className="w-full p-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-sm mb-2 outline-none" />
                  <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Write your review..." required rows={3}
                    className="w-full p-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-sm mb-3 outline-none resize-none" />
                  <button type="submit" disabled={submitting} className="btn-gradient !py-2 !px-5 !rounded-lg text-sm">
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r._id} className="p-4 rounded-xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white text-xs font-semibold">
                        {r.user?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-sm">{r.user?.name}</div>
                        <div className="text-xs text-surface-500">{new Date(r.createdAt).toLocaleDateString()}</div>
                      </div>
                      <div className="ml-auto flex items-center gap-0.5">{[...Array(5)].map((_, i) => <span key={i} className={`text-sm ${i < r.rating ? 'text-accent-500' : 'text-surface-300'}`}>★</span>)}</div>
                    </div>
                    {r.title && <p className="font-semibold text-sm mb-1">{r.title}</p>}
                    <p className="text-sm text-surface-600 dark:text-surface-300">{r.comment}</p>
                  </div>
                ))}
                {reviews.length === 0 && <p className="text-center text-surface-500 py-8">No reviews yet. Be the first to review!</p>}
              </div>
            </div>
          </div>

          {/* Sidebar - Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 shadow-lg">
              <div className="text-center mb-4">
                <span className="text-sm text-surface-500">Starting from</span>
                <div className="text-3xl font-bold text-primary-600">
                  ₹{hostel.roomTypes?.length ? Math.min(...hostel.roomTypes.map((r) => r.price)).toLocaleString() : '0'}
                  <span className="text-sm font-normal text-surface-500">/mo</span>
                </div>
              </div>

              {selectedRoom && (
                <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-900/20 mb-4">
                  <p className="text-sm font-semibold capitalize text-primary-700 dark:text-primary-300">Selected: {selectedRoom.type} Room</p>
                  <p className="text-xs text-primary-600 dark:text-primary-400">₹{selectedRoom.price.toLocaleString()}/month</p>
                </div>
              )}

              <button onClick={handleBook} className="w-full btn-gradient !py-3.5 !rounded-xl text-lg mb-4" disabled={selectedRoom?.available === 0}>
                {selectedRoom?.available === 0 ? 'Not Available' : 'Book Now'}
              </button>

              <div className="space-y-3 text-sm">
                {hostel.contactPhone && (
                  <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                    <HiOutlinePhone className="w-4 h-4" /> {hostel.contactPhone}
                  </div>
                )}
                {hostel.contactEmail && (
                  <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                    <HiOutlineMail className="w-4 h-4" /> {hostel.contactEmail}
                  </div>
                )}
              </div>

              {/* Nearby colleges */}
              {hostel.nearbyColleges?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-surface-200 dark:border-surface-700">
                  <h4 className="font-semibold text-sm mb-2">Nearby Colleges</h4>
                  {hostel.nearbyColleges.map((c, i) => (
                    <div key={i} className="flex justify-between text-sm text-surface-600 dark:text-surface-300 py-1">
                      <span>{c.name}</span>
                      <span className="text-surface-400">{c.distance}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Owner info */}
              {hostel.owner && (
                <div className="mt-4 pt-4 border-t border-surface-200 dark:border-surface-700">
                  <h4 className="font-semibold text-sm mb-2">Managed by</h4>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-semibold">
                      {hostel.owner.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{hostel.owner.name}</p>
                      <p className="text-xs text-surface-500">Property Owner</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostelDetails;
