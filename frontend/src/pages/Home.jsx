import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HiOutlineSearch,
  HiOutlineLocationMarker,
  HiOutlineShieldCheck,
  HiOutlineScale,
  HiOutlineCalendar,
  HiOutlineStar,
  HiOutlineChevronDown,
  HiOutlineArrowRight,
  HiOutlineCheckCircle,
  HiOutlineOfficeBuilding,
  HiStar,
} from 'react-icons/hi';
import { hostelService, reviewService } from '../services';
import HostelCard from '../components/hostel/HostelCard';
import { CardSkeleton, EmptyState } from '../components/common';
import { CITY_IMAGES, HERO_BANNER_IMAGE, handleImageError } from '../utils/media';

const CITIES = ['Pune', 'Mumbai', 'Bangalore', 'Delhi', 'Hyderabad'];

const WHY_ITEMS = [
  {
    icon: HiOutlineShieldCheck,
    title: 'Admin-Verified Listings',
    desc: 'Properties undergo verification review before receiving the Verified badge on the marketplace.',
  },
  {
    icon: HiOutlineScale,
    title: 'Side-by-Side Comparison',
    desc: 'Compare up to three hostels across monthly rent, room types, ratings, and amenities.',
  },
  {
    icon: HiOutlineCalendar,
    title: 'Real-Time Room Inventory',
    desc: 'Room availability updates automatically as bookings are confirmed or cancelled.',
  },
  {
    icon: HiOutlineStar,
    title: 'Stay-Eligible Reviews',
    desc: 'Reviews are restricted to students with confirmed or completed stays at that property.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Search Near Campus',
    desc: 'Filter verified hostels by city, college locality, hostel type, monthly budget, and essential amenities.',
  },
  {
    step: '02',
    title: 'Compare Room Options',
    desc: 'Inspect single, double, triple, or dormitory configurations and compare shortlisted properties side by side.',
  },
  {
    step: '03',
    title: 'Book & Manage Online',
    desc: 'Select your move-in and move-out dates, confirm your reservation, and track everything from your dashboard.',
  },
];

const FAQS = [
  {
    q: 'How does hostel verification work on HostelHub?',
    a: 'Property owners apply for an owner account and submit listings for administrator review. Approved properties display the green Verified badge.',
  },
  {
    q: 'Can I compare multiple hostels before booking?',
    a: 'Yes. Click the scale icon on any hostel card to shortlist up to three properties, then open the Compare view for a full feature-by-feature breakdown.',
  },
  {
    q: 'Who is allowed to post a review?',
    a: 'Only students with a confirmed or completed booking for a hostel can submit a review, helping keep ratings grounded in real stays.',
  },
  {
    q: 'Can I cancel a booking if my plans change?',
    a: 'Active confirmed bookings can be cancelled directly from your My Bookings page, which automatically restores room inventory.',
  },
  {
    q: 'How do property owners list their hostels?',
    a: 'Create an account using the Property Owner option during signup (or apply from Profile Settings). Once approved by an administrator, you can list and manage properties.',
  },
];

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hostelType, setHostelType] = useState('');
  const [featured, setFeatured] = useState([]);
  const [cityCounts, setCityCounts] = useState({});
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    Promise.all([
      hostelService.getFeatured(),
      hostelService.getAll({ limit: 50 }),
    ])
      .then(async ([featRes, allRes]) => {
        if (!active) return;
        const featuredList = featRes.data.hostels || [];
        const allList = allRes.data.hostels || [];
        setFeatured(featuredList);

        const counts = {};
        for (const h of allList) {
          const city = h.address?.city;
          if (city) counts[city] = (counts[city] || 0) + 1;
        }
        setCityCounts(counts);

        // Fetch real reviews from the top featured hostels
        const sampleHostels = featuredList.slice(0, 3);
        const reviewResults = await Promise.all(
          sampleHostels.map((h) =>
            reviewService
              .getForHostel(h._id, { limit: 2 })
              .then((res) => (res.data.reviews || []).map((r) => ({ ...r, hostelName: h.name, hostelId: h._id })))
              .catch(() => [])
          )
        );
        if (active) {
          setRecentReviews(reviewResults.flat().slice(0, 3));
        }
      })
      .catch((err) => console.error('Failed to load homepage data:', err))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (hostelType) params.set('type', hostelType);
    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : '/search');
  };

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      {/* A. HERO */}
      <section className="relative pt-24 pb-16 lg:pt-28 lg:pb-22 bg-surface-900 overflow-hidden">
        <img
          src={HERO_BANNER_IMAGE}
          alt="Modern student hostel common lounge"
          onError={handleImageError}
          className="absolute inset-0 w-full h-full object-cover opacity-55 brightness-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-surface-950/85 via-surface-950/65 to-surface-950/40"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-surface-100 text-xs font-semibold mb-5">
              <HiOutlineShieldCheck className="w-4 h-4 text-emerald-400" />
              Student Accommodation Marketplace
            </span>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1] mb-5">
              Find verified student hostels near your campus
            </h1>

            <p className="text-base sm:text-lg text-surface-300 leading-relaxed mb-8 max-w-2xl">
              Discover student-ready PGs and hostels with transparent monthly pricing, room
              availability, side-by-side comparison, and reviews from booked residents.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="bg-white dark:bg-surface-900 p-2 rounded-2xl shadow-xl border border-surface-200 dark:border-surface-800 flex flex-col sm:flex-row gap-2"
            >
              <div className="flex items-center gap-2.5 flex-1 px-3 py-1">
                <HiOutlineLocationMarker className="w-5 h-5 text-primary-600 shrink-0" />
                <label htmlFor="hero-search" className="sr-only">
                  Search by city, locality, or hostel name
                </label>
                <input
                  id="hero-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search city, locality, or hostel name (e.g. Pune)"
                  className="w-full py-2 bg-transparent text-sm text-surface-900 dark:text-white placeholder:text-surface-400 focus:outline-none"
                />
              </div>

              <div className="sm:border-l border-surface-200 dark:border-surface-800 sm:pl-2 flex items-center">
                <label htmlFor="hero-type" className="sr-only">
                  Hostel type
                </label>
                <select
                  id="hero-type"
                  value={hostelType}
                  onChange={(e) => setHostelType(e.target.value)}
                  className="w-full sm:w-36 px-3 py-2.5 rounded-xl bg-surface-50 dark:bg-surface-800 text-sm font-medium text-surface-700 dark:text-surface-200 focus:outline-none"
                >
                  <option value="">All Types</option>
                  <option value="boys">Boys</option>
                  <option value="girls">Girls</option>
                  <option value="coed">Co-ed</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-gradient inline-flex items-center justify-center gap-2 !rounded-xl !px-6 !py-3 shrink-0 text-sm"
              >
                <HiOutlineSearch className="w-4 h-4" />
                Search Hostels
              </button>
            </form>

            {/* Quick City Chips */}
            <div className="flex flex-wrap items-center gap-2 mt-5 text-xs text-surface-300">
              <span className="text-surface-400">Popular:</span>
              {CITIES.map((city) => (
                <Link
                  key={city}
                  to={`/search?q=${encodeURIComponent(city)}`}
                  className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  {city}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* B. POPULAR DESTINATIONS */}
      <section className="py-16 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-1">
                Explore by City
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
                Popular Student Destinations
              </h2>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700"
            >
              Browse all locations <HiOutlineArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {CITIES.map((city) => {
              const count = cityCounts[city];
              return (
                <Link
                  key={city}
                  to={`/search?q=${encodeURIComponent(city)}`}
                  className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-surface-200 dark:bg-surface-800 border border-surface-200 dark:border-surface-800 shadow-xs"
                >
                  <img
                    src={CITY_IMAGES[city]}
                    alt={`${city} student accommodation`}
                    loading="lazy"
                    onError={handleImageError}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-950/85 via-surface-950/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="font-display font-bold text-lg leading-tight">{city}</h3>
                    <p className="text-xs text-surface-200 mt-0.5">
                      {typeof count === 'number' && count > 0
                        ? `${count} listed ${count === 1 ? 'hostel' : 'hostels'}`
                        : 'Explore stays'}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* C. FEATURED HOSTELS */}
      <section className="py-16 bg-white dark:bg-surface-900 border-y border-surface-200 dark:border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-1">
                Featured Stays
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
                Top-Rated Hostels
              </h2>
              <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
                Live featured properties from our marketplace directory.
              </p>
            </div>
            <Link
              to="/search"
              className="btn-outline inline-flex items-center gap-2 text-sm self-start sm:self-auto"
            >
              View All Hostels <HiOutlineArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <EmptyState
              icon={HiOutlineOfficeBuilding}
              title="No featured hostels available"
              description="Explore the full directory to browse all active student accommodations."
              actionLabel="Browse All Hostels"
              actionPath="/search"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featured.map((hostel) => (
                <HostelCard key={hostel._id} hostel={hostel} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* D. WHY HOSTELHUB */}
      <section id="why-hostelhub" className="py-16 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-1">
              Why HostelHub
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
              Designed for reliable student bookings
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-base font-bold text-surface-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. HOW IT WORKS */}
      <section
        id="how-it-works"
        className="py-16 bg-white dark:bg-surface-900 border-y border-surface-200 dark:border-surface-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-1">
              Simple Process
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
              How HostelHub works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-2xl bg-surface-50 dark:bg-surface-800/60 border border-surface-200 dark:border-surface-800"
              >
                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-primary-600 text-white text-xs font-bold mb-4">
                  Step {item.step}
                </span>
                <h3 className="font-display text-lg font-bold text-surface-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. RECENT RESIDENT REVIEWS (from real backend records) */}
      {recentReviews.length > 0 && (
        <section className="py-16 bg-surface-50 dark:bg-surface-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-1">
                Community Feedback
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
                Recent Hostel Reviews
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentReviews.map((review) => (
                <div
                  key={review._id}
                  className="p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                        {[...Array(5)].map((_, idx) => (
                          <HiStar
                            key={idx}
                            className={`w-4 h-4 ${
                              idx < review.rating ? 'text-amber-500' : 'text-surface-200 dark:text-surface-700'
                            }`}
                          />
                        ))}
                      </div>
                      <Link
                        to={`/hostel/${review.hostelId}`}
                        className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline truncate max-w-40"
                      >
                        {review.hostelName}
                      </Link>
                    </div>
                    {review.title && (
                      <h3 className="font-display font-bold text-sm text-surface-900 dark:text-white mb-1.5">
                        {review.title}
                      </h3>
                    )}
                    <p className="text-sm text-surface-600 dark:text-surface-300 leading-relaxed line-clamp-3">
                      "{review.comment}"
                    </p>
                  </div>

                  <div className="flex items-center gap-3 mt-5 pt-4 border-t border-surface-100 dark:border-surface-800">
                    <div className="w-9 h-9 rounded-full bg-surface-900 dark:bg-primary-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {review.user?.name?.charAt(0).toUpperCase() || 'S'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-surface-900 dark:text-white truncate">
                        {review.user?.name || 'Student'}
                      </p>
                      <p className="text-xs text-surface-500 flex items-center gap-1">
                        <HiOutlineCheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        Reviewed Stay
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* G. FAQ */}
      <section
        id="faq"
        className="py-16 bg-white dark:bg-surface-900 border-t border-surface-200 dark:border-surface-800"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-1">
              FAQ
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, i) => {
              const isOpen = openFaq === i;
              const panelId = `faq-panel-${i}`;
              return (
                <div
                  key={faq.q}
                  className="rounded-xl border border-surface-200 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-900 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left hover:bg-surface-100/70 dark:hover:bg-surface-800/60 transition-colors"
                  >
                    <span className="font-semibold text-sm sm:text-base text-surface-900 dark:text-white">
                      {faq.q}
                    </span>
                    <HiOutlineChevronDown
                      className={`w-5 h-5 shrink-0 text-surface-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      className="px-5 pb-5 text-sm text-surface-600 dark:text-surface-300 leading-relaxed"
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* H. CTA */}
      <section className="py-16 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-surface-900 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border border-surface-800">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                Ready to find your next student stay?
              </h2>
              <p className="text-sm sm:text-base text-surface-300">
                Browse active hostels, compare room pricing, or create an account to save favorites and book online.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/search"
                className="px-6 py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold transition-colors"
              >
                Explore Hostels
              </Link>
              <Link
                to="/signup"
                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/20 transition-colors"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
