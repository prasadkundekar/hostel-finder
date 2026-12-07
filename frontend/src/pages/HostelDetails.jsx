import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  HiStar,
  HiOutlineStar,
  HiOutlineLocationMarker,
  HiOutlineHeart,
  HiHeart,
  HiOutlinePhone,
  HiOutlineMail,
  HiOutlineShieldCheck,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineScale,
  HiOutlineCheckCircle,
  HiOutlineArrowLeft,
} from 'react-icons/hi';
import { hostelService, reviewService, favoriteService, userService } from '../services';
import { useAuth } from '../hooks/useAuth';
import { Button, Badge, Card, Alert } from '../components/common';
import { HOSTEL_FALLBACK_IMAGE, resolveHostelImage, handleImageError } from '../utils/media';
import { getAmenityMeta } from '../utils/amenities';
import { toggleCompareId, useCompareIds } from '../utils/compareStorage';
import toast from 'react-hot-toast';

const HostelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const compareIds = useCompareIds();

  const [hostel, setHostel] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [isFav, setIsFav] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  const isCompared = compareIds.includes(id);

  const fetchDetails = useCallback(() => {
    return Promise.all([
      hostelService.getOne(id),
      reviewService.getForHostel(id),
    ]).then(([hostelRes, reviewRes]) => {
      const h = hostelRes.data.hostel;
      setHostel(h);
      setReviews(reviewRes.data.reviews || []);
      if (h.roomTypes?.length) setSelectedRoom(h.roomTypes[0]);

      if (user) {
        favoriteService
          .check(id)
          .then((favRes) => setIsFav(favRes.data.isFavorited))
          .catch(() => {});
        userService.addRecentlyViewed(id).catch(() => {});
      }
    });
  }, [id, user]);

  useEffect(() => {
    let active = true;
    fetchDetails()
      .catch(() => {
        if (active) {
          toast.error('Failed to load hostel');
          navigate('/search');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchDetails, navigate]);

  const handleFavorite = async () => {
    if (!user) {
      toast.error('Please sign in to save hostels');
      return;
    }
    try {
      const { data } = await favoriteService.toggle(id);
      setIsFav(data.isFavorited);
      toast.success(data.message);
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  const handleCompare = () => {
    const res = toggleCompareId(id);
    if (res.limitReached) {
      toast.error('You can compare up to 3 hostels at a time');
      return;
    }
    toast.success(res.added ? 'Added to compare' : 'Removed from compare');
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to submit a review');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await reviewService.create(id, reviewForm);
      setReviews((prev) => [data.review, ...prev]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review submitted!');
      fetchDetails().catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Unable to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleBook = () => {
    if (!user) {
      toast.error('Please sign in to book a room');
      navigate('/login');
      return;
    }
    if (!selectedRoom) {
      toast.error('Please select a room type');
      return;
    }
    navigate(`/book/${id}?room=${selectedRoom.type}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="h-80 sm:h-96 rounded-2xl skeleton" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="h-8 w-1/2 skeleton rounded-lg" />
              <div className="h-24 w-full skeleton rounded-xl" />
            </div>
            <div className="h-72 skeleton rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!hostel) return null;

  const images = hostel.images?.length ? hostel.images : [HOSTEL_FALLBACK_IMAGE];

  return (
    <div className="min-h-screen pt-20 pb-16 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Link
          to="/search"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-surface-600 dark:text-surface-300 hover:text-primary-600 mb-4"
        >
          <HiOutlineArrowLeft className="w-4 h-4" /> Back to Explore Hostels
        </Link>

        {/* Image Gallery */}
        <div className="space-y-3 mb-8">
          <div className="relative w-full rounded-2xl overflow-hidden aspect-[16/10] sm:aspect-[16/7] bg-surface-200 dark:bg-surface-800 border border-surface-200 dark:border-surface-800">
            <img
              src={resolveHostelImage(images[imgIdx])}
              alt={hostel.name}
              onError={handleImageError}
              className="w-full h-full object-cover"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => setImgIdx((p) => (p === 0 ? images.length - 1 : p - 1))}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 hover:bg-white text-surface-900 shadow-md transition-colors"
                >
                  <HiOutlineChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => setImgIdx((p) => (p === images.length - 1 ? 0 : p + 1))}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 hover:bg-white text-surface-900 shadow-md transition-colors"
                >
                  <HiOutlineChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  className={`relative w-24 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                    i === imgIdx ? 'border-primary-600' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveHostelImage(src)}
                    alt={`${hostel.name} view ${i + 1}`}
                    onError={handleImageError}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-8">
            <Card>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Badge variant="primary" className="capitalize">
                  {hostel.type === 'coed' ? 'Co-ed' : hostel.type}
                </Badge>
                {hostel.isVerified && (
                  <Badge variant="success" icon={HiOutlineShieldCheck}>
                    Verified Property
                  </Badge>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white mb-2">
                    {hostel.name}
                  </h1>
                  <p className="flex items-center gap-1.5 text-sm text-surface-500 dark:text-surface-400">
                    <HiOutlineLocationMarker className="w-4 h-4 shrink-0" />
                    {hostel.address?.street}, {hostel.address?.city}, {hostel.address?.state}{' '}
                    {hostel.address?.pincode}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant={isCompared ? 'primary' : 'outline'}
                    size="sm"
                    onClick={handleCompare}
                  >
                    <HiOutlineScale className="w-4 h-4" />
                    {isCompared ? 'In Compare' : 'Compare'}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleFavorite}>
                    {isFav ? (
                      <HiHeart className="w-4 h-4 text-red-500" />
                    ) : (
                      <HiOutlineHeart className="w-4 h-4" />
                    )}
                    {isFav ? 'Saved' : 'Save'}
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-surface-100 dark:border-surface-800 text-sm">
                <div className="flex items-center gap-1.5">
                  <HiStar className="w-5 h-5 text-amber-500" />
                  <span className="font-bold text-surface-900 dark:text-white">
                    {hostel.rating ? hostel.rating.toFixed(1) : 'New'}
                  </span>
                  <span className="text-surface-500">({hostel.reviewCount || 0} reviews)</span>
                </div>
                {hostel.totalBeds > 0 && (
                  <span className="text-surface-500">
                    {Math.max(0, hostel.totalBeds - hostel.occupiedBeds)} of {hostel.totalBeds} beds open
                  </span>
                )}
              </div>
            </Card>

            {/* About */}
            <Card>
              <h2 className="font-display text-lg font-bold text-surface-900 dark:text-white mb-3">
                About this hostel
              </h2>
              <p className="text-sm text-surface-600 dark:text-surface-300 leading-relaxed">
                {hostel.description}
              </p>
            </Card>

            {/* Room Types */}
            <Card>
              <h2 className="font-display text-lg font-bold text-surface-900 dark:text-white mb-4">
                Select a Room Type
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {hostel.roomTypes?.map((room) => {
                  const isSelected = selectedRoom?.type === room.type;
                  return (
                    <button
                      key={room.type}
                      type="button"
                      onClick={() => setSelectedRoom(room)}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${
                        isSelected
                          ? 'border-primary-600 bg-primary-50/60 dark:bg-primary-900/20'
                          : 'border-surface-200 dark:border-surface-700 hover:border-surface-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-display font-bold capitalize text-surface-900 dark:text-white">
                          {room.type} Room
                        </span>
                        <Badge variant={room.available > 0 ? 'success' : 'danger'} size="sm">
                          {room.available > 0 ? `${room.available} available` : 'Full'}
                        </Badge>
                      </div>
                      <div className="font-display text-2xl font-bold text-surface-900 dark:text-white">
                        ₹{room.price.toLocaleString()}
                        <span className="text-xs font-normal text-surface-500">/month</span>
                      </div>
                      <p className="text-xs text-surface-500 mt-1">
                        Max capacity: {room.capacity} {room.capacity === 1 ? 'person' : 'people'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Amenities */}
            {hostel.amenities?.length > 0 && (
              <Card>
                <h2 className="font-display text-lg font-bold text-surface-900 dark:text-white mb-4">
                  Amenities
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {hostel.amenities.map((key) => {
                    const meta = getAmenityMeta(key);
                    const Icon = meta.icon;
                    return (
                      <div
                        key={key}
                        className="flex items-center gap-2.5 p-3 rounded-xl bg-surface-50 dark:bg-surface-800/70 border border-surface-200/70 dark:border-surface-700"
                      >
                        <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400 shrink-0" />
                        <span className="text-sm font-medium text-surface-700 dark:text-surface-200">
                          {meta.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* House Rules */}
            {hostel.rules?.length > 0 && (
              <Card>
                <h2 className="font-display text-lg font-bold text-surface-900 dark:text-white mb-3">
                  House Rules
                </h2>
                <ul className="space-y-2">
                  {hostel.rules.map((rule, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-surface-600 dark:text-surface-300"
                    >
                      <HiOutlineCheckCircle className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Reviews */}
            <Card>
              <h2 className="font-display text-lg font-bold text-surface-900 dark:text-white mb-4">
                Resident Reviews ({reviews.length})
              </h2>

              {user && (
                <form
                  onSubmit={handleReview}
                  className="mb-6 p-4 rounded-xl bg-surface-50 dark:bg-surface-800/60 border border-surface-200 dark:border-surface-700 space-y-3"
                >
                  <Alert variant="info">
                    Reviews are enabled for students with a confirmed or completed booking at this hostel.
                  </Alert>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-surface-700 dark:text-surface-300">
                      Your Rating:
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          type="button"
                          key={s}
                          aria-label={`Rate ${s} star${s > 1 ? 's' : ''}`}
                          onClick={() => setReviewForm({ ...reviewForm, rating: s })}
                          className="p-0.5"
                        >
                          {s <= reviewForm.rating ? (
                            <HiStar className="w-5 h-5 text-amber-500" />
                          ) : (
                            <HiOutlineStar className="w-5 h-5 text-surface-300 dark:text-surface-600" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                    placeholder="Review headline (optional)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm focus:border-primary-600 focus:outline-none"
                  />
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    placeholder="Share your experience with rooms, food, safety, and connectivity..."
                    required
                    minLength={5}
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm focus:border-primary-600 focus:outline-none resize-none"
                  />
                  <Button type="submit" isLoading={submitting} size="sm">
                    Submit Review
                  </Button>
                </form>
              )}

              <div className="space-y-4">
                {reviews.map((r) => (
                  <div
                    key={r._id}
                    className="p-4 rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full bg-surface-900 dark:bg-primary-600 flex items-center justify-center text-white text-xs font-bold">
                        {r.user?.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-surface-900 dark:text-white">
                          {r.user?.name}
                        </p>
                        <p className="text-xs text-surface-500">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="ml-auto flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <HiStar
                            key={i}
                            className={`w-4 h-4 ${
                              i < r.rating ? 'text-amber-500' : 'text-surface-200 dark:text-surface-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {r.title && (
                      <p className="font-semibold text-sm text-surface-900 dark:text-white mb-1">
                        {r.title}
                      </p>
                    )}
                    <p className="text-sm text-surface-600 dark:text-surface-300">{r.comment}</p>
                  </div>
                ))}
                {reviews.length === 0 && (
                  <p className="text-center text-sm text-surface-500 py-6">
                    No reviews yet for this property.
                  </p>
                )}
              </div>
            </Card>
          </div>

          {/* Sticky Booking Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                  Starting from
                </p>
                <div className="font-display text-3xl font-extrabold text-surface-900 dark:text-white mt-1">
                  ₹
                  {hostel.roomTypes?.length
                    ? Math.min(...hostel.roomTypes.map((r) => r.price)).toLocaleString()
                    : '0'}
                  <span className="text-sm font-normal text-surface-500">/month</span>
                </div>
              </div>

              {selectedRoom && (
                <div className="p-3.5 rounded-xl bg-primary-50 dark:bg-primary-900/20 border border-primary-200/70 dark:border-primary-800">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold capitalize text-primary-900 dark:text-primary-200">
                      {selectedRoom.type} Room
                    </span>
                    <span className="text-sm font-bold text-primary-700 dark:text-primary-300">
                      ₹{selectedRoom.price.toLocaleString()}/mo
                    </span>
                  </div>
                  <p className="text-xs text-primary-700/80 dark:text-primary-300/80 mt-0.5">
                    {selectedRoom.available} room(s) available · Max {selectedRoom.capacity} guest(s)
                  </p>
                </div>
              )}

              <Button
                size="lg"
                className="w-full"
                onClick={handleBook}
                disabled={selectedRoom?.available === 0}
              >
                {selectedRoom?.available === 0 ? 'Room Unavailable' : 'Reserve Room'}
              </Button>

              {(hostel.contactPhone || hostel.contactEmail) && (
                <div className="pt-4 border-t border-surface-100 dark:border-surface-800 space-y-2.5 text-sm">
                  {hostel.contactPhone && (
                    <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                      <HiOutlinePhone className="w-4 h-4 text-surface-400" />
                      <span>{hostel.contactPhone}</span>
                    </div>
                  )}
                  {hostel.contactEmail && (
                    <div className="flex items-center gap-2 text-surface-600 dark:text-surface-300">
                      <HiOutlineMail className="w-4 h-4 text-surface-400" />
                      <span className="truncate">{hostel.contactEmail}</span>
                    </div>
                  )}
                </div>
              )}

              {hostel.nearbyColleges?.length > 0 && (
                <div className="pt-4 border-t border-surface-100 dark:border-surface-800">
                  <h3 className="font-display font-bold text-sm text-surface-900 dark:text-white mb-2">
                    Nearby Colleges
                  </h3>
                  <div className="space-y-1.5">
                    {hostel.nearbyColleges.map((c, i) => (
                      <div key={i} className="flex justify-between text-xs text-surface-600 dark:text-surface-300">
                        <span>{c.name}</span>
                        <span className="font-medium text-surface-500">{c.distance}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hostel.owner && (
                <div className="pt-4 border-t border-surface-100 dark:border-surface-800">
                  <h3 className="font-display font-bold text-sm text-surface-900 dark:text-white mb-2.5">
                    Managed by
                  </h3>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-900 dark:bg-primary-600 flex items-center justify-center text-white text-sm font-bold">
                      {hostel.owner.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-surface-900 dark:text-white">
                        {hostel.owner.name}
                      </p>
                      <p className="text-xs text-surface-500">Property Owner</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostelDetails;
