import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  HiOutlineSearch,
  HiOutlineAdjustments,
  HiOutlineX,
  HiOutlineScale,
  HiOutlineOfficeBuilding,
} from 'react-icons/hi';
import { hostelService, favoriteService } from '../services';
import { useAuth } from '../hooks/useAuth';
import HostelCard from '../components/hostel/HostelCard';
import { CardSkeleton, EmptyState, Pagination, Alert, Button } from '../components/common';
import { getAmenityMeta } from '../utils/amenities';
import { useCompareIds, clearCompareIds } from '../utils/compareStorage';

const AMENITY_KEYS = [
  'wifi',
  'ac',
  'food',
  'laundry',
  'parking',
  'gym',
  'library',
  'cctv',
  'power_backup',
  'hot_water',
  'study_room',
  'attached_bathroom',
];

const parseFiltersFromParams = (params) => ({
  search: params.get('q') || params.get('search') || '',
  type: params.get('type') || '',
  city: params.get('city') || '',
  minPrice: params.get('minPrice') || '',
  maxPrice: params.get('maxPrice') || '',
  amenities: params.get('amenities')?.split(',').filter(Boolean) || [],
  rating: params.get('rating') || '',
  sort: params.get('sort') || '-rating',
  page: Math.max(1, Number(params.get('page')) || 1),
});

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const compareIds = useCompareIds();

  const [filters, setFilters] = useState(() => parseFiltersFromParams(searchParams));
  const [hostels, setHostels] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const syncUrlParams = useCallback(
    (next) => {
      const sp = new URLSearchParams();
      if (next.search) sp.set('q', next.search);
      if (next.type) sp.set('type', next.type);
      if (next.city) sp.set('city', next.city);
      if (next.minPrice) sp.set('minPrice', next.minPrice);
      if (next.maxPrice) sp.set('maxPrice', next.maxPrice);
      if (next.amenities?.length) sp.set('amenities', next.amenities.join(','));
      if (next.rating) sp.set('rating', next.rating);
      if (next.sort && next.sort !== '-rating') sp.set('sort', next.sort);
      if (next.page && next.page > 1) sp.set('page', String(next.page));
      setSearchParams(sp, { replace: true });
    },
    [setSearchParams]
  );

  const loadResults = useCallback((activeFilters) => {
    const params = {
      page: activeFilters.page,
      limit: 12,
      sort: activeFilters.sort,
    };
    if (activeFilters.search) params.search = activeFilters.search;
    if (activeFilters.type) params.type = activeFilters.type;
    if (activeFilters.city) params.city = activeFilters.city;
    if (activeFilters.minPrice) params.minPrice = activeFilters.minPrice;
    if (activeFilters.maxPrice) params.maxPrice = activeFilters.maxPrice;
    if (activeFilters.amenities.length) params.amenities = activeFilters.amenities.join(',');
    if (activeFilters.rating) params.rating = activeFilters.rating;

    setErrorMsg('');
    return hostelService
      .getAll(params)
      .then(({ data }) => {
        setHostels(data.hostels || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 0);
      })
      .catch((err) => {
        setErrorMsg(err.response?.data?.message || 'Unable to load hostels right now.');
      })
      .finally(() => setLoading(false));
  }, []);

  // Respond when URL query changes (e.g., from Navbar or Homepage links)
  const searchKey = searchParams.toString();
  useEffect(() => {
    const parsed = parseFiltersFromParams(new URLSearchParams(searchKey));
    let active = true;
    const params = { page: parsed.page, limit: 12, sort: parsed.sort };
    if (parsed.search) params.search = parsed.search;
    if (parsed.type) params.type = parsed.type;
    if (parsed.city) params.city = parsed.city;
    if (parsed.minPrice) params.minPrice = parsed.minPrice;
    if (parsed.maxPrice) params.maxPrice = parsed.maxPrice;
    if (parsed.amenities.length) params.amenities = parsed.amenities.join(',');
    if (parsed.rating) params.rating = parsed.rating;

    hostelService
      .getAll(params)
      .then(({ data }) => {
        if (!active) return;
        setFilters(parsed);
        setErrorMsg('');
        setHostels(data.hostels || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 0);
      })
      .catch((err) => {
        if (active) setErrorMsg(err.response?.data?.message || 'Unable to load hostels right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchKey]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    favoriteService
      .getMy()
      .then(({ data }) => {
        if (!active) return;
        setFavoriteIds(new Set((data.favorites || []).map((f) => f.hostel?._id).filter(Boolean)));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const applyAndFetch = (nextFilters) => {
    setLoading(true);
    setFilters(nextFilters);
    syncUrlParams(nextFilters);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    applyAndFetch({ ...filters, page: 1 });
  };

  const toggleAmenity = (amenity) => {
    setFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const clearFilters = () => {
    const reset = {
      search: '',
      type: '',
      city: '',
      minPrice: '',
      maxPrice: '',
      amenities: [],
      rating: '',
      sort: '-rating',
      page: 1,
    };
    setShowFilters(false);
    applyAndFetch(reset);
  };

  const activeFilterCount =
    [filters.type, filters.city, filters.minPrice, filters.maxPrice, filters.rating].filter(Boolean)
      .length + filters.amenities.length;

  return (
    <div className="min-h-screen pt-20 pb-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
            Explore Student Hostels
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
            Filter by city, room pricing, rating, and amenities to find the right stay.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col lg:flex-row gap-3 mb-5">
          <form onSubmit={handleSearch} className="flex-1 flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
              <label htmlFor="search-query" className="sr-only">
                Search hostels, cities, or descriptions
              </label>
              <input
                id="search-query"
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search hostel name, locality, or city..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm text-surface-900 dark:text-white focus:border-primary-600 focus:ring-2 focus:ring-primary-500/20 focus:outline-none"
              />
            </div>
            <Button type="submit" size="lg" className="shrink-0">
              Search
            </Button>
          </form>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              aria-expanded={showFilters}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                showFilters || activeFilterCount > 0
                  ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                  : 'border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-200 hover:bg-surface-50'
              }`}
            >
              <HiOutlineAdjustments className="w-4 h-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-primary-600 text-white text-xs leading-none">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <label htmlFor="sort-select" className="sr-only">
              Sort hostels
            </label>
            <select
              id="sort-select"
              value={filters.sort}
              onChange={(e) => applyAndFetch({ ...filters, sort: e.target.value, page: 1 })}
              className="px-3.5 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm font-medium text-surface-700 dark:text-surface-200 focus:border-primary-600 focus:outline-none"
            >
              <option value="-rating">Top Rated</option>
              <option value="-createdAt">Newest First</option>
              <option value="roomTypes.price">Price: Low to High</option>
              <option value="-roomTypes.price">Price: High to Low</option>
              <option value="-reviewCount">Most Reviewed</option>
            </select>
          </div>
        </div>

        {/* Expandable Filters Panel */}
        {showFilters && (
          <div className="mb-6 p-6 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-base text-surface-900 dark:text-white">
                Filter Hostels
              </h2>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
              >
                Reset all filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-5">
              <div>
                <label className="block text-xs font-semibold text-surface-600 dark:text-surface-300 mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  placeholder="e.g. Pune"
                  className="w-full px-3 py-2 rounded-xl border border-surface-300 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 text-sm text-surface-900 dark:text-white focus:border-primary-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-surface-600 dark:text-surface-300 mb-1.5">
                  Hostel Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-surface-300 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 text-sm text-surface-900 dark:text-white focus:border-primary-600 focus:outline-none"
                >
                  <option value="">All Types</option>
                  <option value="boys">Boys</option>
                  <option value="girls">Girls</option>
                  <option value="coed">Co-ed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-surface-600 dark:text-surface-300 mb-1.5">
                  Min Price (₹/mo)
                </label>
                <input
                  type="number"
                  min={0}
                  value={filters.minPrice}
                  onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-xl border border-surface-300 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 text-sm text-surface-900 dark:text-white focus:border-primary-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-surface-600 dark:text-surface-300 mb-1.5">
                  Max Price (₹/mo)
                </label>
                <input
                  type="number"
                  min={0}
                  value={filters.maxPrice}
                  onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  placeholder="25000"
                  className="w-full px-3 py-2 rounded-xl border border-surface-300 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 text-sm text-surface-900 dark:text-white focus:border-primary-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-surface-600 dark:text-surface-300 mb-1.5">
                  Minimum Rating
                </label>
                <select
                  value={filters.rating}
                  onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-surface-300 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 text-sm text-surface-900 dark:text-white focus:border-primary-600 focus:outline-none"
                >
                  <option value="">Any rating</option>
                  <option value="4">4.0+ stars</option>
                  <option value="3">3.0+ stars</option>
                  <option value="2">2.0+ stars</option>
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-surface-600 dark:text-surface-300 mb-2">
                Amenities
              </p>
              <div className="flex flex-wrap gap-2">
                {AMENITY_KEYS.map((key) => {
                  const meta = getAmenityMeta(key);
                  const Icon = meta.icon;
                  const selected = filters.amenities.includes(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleAmenity(key)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selected
                          ? 'bg-primary-600 border-primary-600 text-white'
                          : 'bg-surface-50 dark:bg-surface-800 border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-300 hover:border-surface-400'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {meta.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-5 pt-4 border-t border-surface-100 dark:border-surface-800">
              <Button variant="outline" size="sm" onClick={() => setShowFilters(false)}>
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setShowFilters(false);
                  applyAndFetch({ ...filters, page: 1 });
                }}
              >
                Apply Filters
              </Button>
            </div>
          </div>
        )}

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {filters.city && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-xs font-medium">
                City: {filters.city}
                <button
                  type="button"
                  aria-label="Remove city filter"
                  onClick={() => applyAndFetch({ ...filters, city: '', page: 1 })}
                >
                  <HiOutlineX className="w-3.5 h-3.5 text-surface-500" />
                </button>
              </span>
            )}
            {filters.type && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-xs font-medium capitalize">
                Type: {filters.type}
                <button
                  type="button"
                  aria-label="Remove type filter"
                  onClick={() => applyAndFetch({ ...filters, type: '', page: 1 })}
                >
                  <HiOutlineX className="w-3.5 h-3.5 text-surface-500" />
                </button>
              </span>
            )}
            {(filters.minPrice || filters.maxPrice) && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-xs font-medium">
                Price: ₹{filters.minPrice || '0'} – ₹{filters.maxPrice || 'Any'}
                <button
                  type="button"
                  aria-label="Remove price filter"
                  onClick={() => applyAndFetch({ ...filters, minPrice: '', maxPrice: '', page: 1 })}
                >
                  <HiOutlineX className="w-3.5 h-3.5 text-surface-500" />
                </button>
              </span>
            )}
            {filters.rating && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-xs font-medium">
                {filters.rating}+ Stars
                <button
                  type="button"
                  aria-label="Remove rating filter"
                  onClick={() => applyAndFetch({ ...filters, rating: '', page: 1 })}
                >
                  <HiOutlineX className="w-3.5 h-3.5 text-surface-500" />
                </button>
              </span>
            )}
            {filters.amenities.map((a) => (
              <span
                key={a}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-xs font-medium"
              >
                {getAmenityMeta(a).shortLabel}
                <button
                  type="button"
                  aria-label={`Remove ${a} filter`}
                  onClick={() =>
                    applyAndFetch({
                      ...filters,
                      amenities: filters.amenities.filter((x) => x !== a),
                      page: 1,
                    })
                  }
                >
                  <HiOutlineX className="w-3.5 h-3.5 text-surface-500" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Error Banner */}
        {errorMsg && (
          <Alert variant="error" className="mb-6">
            <div className="flex items-center justify-between gap-4">
              <span>{errorMsg}</span>
              <Button size="sm" variant="outline" onClick={() => loadResults(filters)}>
                Retry
              </Button>
            </div>
          </Alert>
        )}

        {/* Results Meta */}
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-surface-600 dark:text-surface-400">
            {loading ? 'Loading hostels...' : `${total} ${total === 1 ? 'hostel' : 'hostels'} found`}
          </p>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : hostels.length === 0 ? (
          <EmptyState
            icon={HiOutlineOfficeBuilding}
            title="No hostels match your filters"
            description="Try widening your budget range, clearing some amenities, or searching another city."
            actionLabel="Clear Filters"
            action={clearFilters}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {hostels.map((hostel) => (
              <HostelCard
                key={hostel._id}
                hostel={hostel}
                initialFavorited={favoriteIds.has(hostel._id)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Pagination
            currentPage={filters.page}
            totalPages={totalPages}
            onPageChange={(page) => applyAndFetch({ ...filters, page })}
            className="mt-10"
          />
        )}
      </div>

      {/* Floating Compare Tray */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-surface-900 text-white px-5 py-3.5 shadow-2xl border border-surface-700 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm">
            <HiOutlineScale className="w-5 h-5 text-primary-400 shrink-0" />
            <span>
              <strong>{compareIds.length}</strong> of 3 hostels selected for comparison
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={clearCompareIds}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-surface-300 hover:text-white hover:bg-surface-800"
            >
              Clear
            </button>
            <Link
              to={`/compare?ids=${compareIds.join(',')}`}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                compareIds.length >= 2
                  ? 'bg-primary-600 hover:bg-primary-500 text-white'
                  : 'bg-surface-700 text-surface-300'
              }`}
            >
              Compare Now
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
