import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineSearch, HiOutlineAdjustments, HiOutlineX, HiOutlineViewGrid, HiOutlineViewList } from 'react-icons/hi';
import { hostelService } from '../services/hostelService';
import HostelCard from '../components/hostel/HostelCard';

const amenitiesList = ['wifi', 'ac', 'food', 'laundry', 'parking', 'gym', 'library', 'cctv', 'power_backup', 'hot_water', 'study_room', 'attached_bathroom'];

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('q') || '',
    type: searchParams.get('type') || '',
    city: searchParams.get('city') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    amenities: searchParams.get('amenities')?.split(',').filter(Boolean) || [],
    rating: searchParams.get('rating') || '',
    sort: searchParams.get('sort') || '-rating',
    page: Number(searchParams.get('page')) || 1,
  });

  useEffect(() => {
    fetchHostels();
  }, [filters.page, filters.sort]);

  const fetchHostels = async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: 12, sort: filters.sort };
      if (filters.search) params.search = filters.search;
      if (filters.type) params.type = filters.type;
      if (filters.city) params.city = filters.city;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.amenities.length) params.amenities = filters.amenities.join(',');
      if (filters.rating) params.rating = filters.rating;

      const { data } = await hostelService.getAll(params);
      setHostels(data.hostels);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ ...filters, page: 1 });
    fetchHostels();
  };

  const toggleAmenity = (a) => {
    setFilters((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }));
  };

  const clearFilters = () => {
    setFilters({ search: '', type: '', city: '', minPrice: '', maxPrice: '', amenities: [], rating: '', sort: '-rating', page: 1 });
  };

  const activeFilterCount = [filters.type, filters.city, filters.minPrice, filters.maxPrice, filters.rating].filter(Boolean).length + filters.amenities.length;

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search header */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="flex-1 relative">
              <HiOutlineSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
              <input
                type="text" value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search hostels, cities, colleges..."
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <button type="submit" className="btn-gradient !py-3 !px-6 !rounded-xl">Search</button>
          </form>

          <div className="flex gap-2">
            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors relative">
              <HiOutlineAdjustments className="w-5 h-5" /> Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary-500 text-white text-xs flex items-center justify-center">{activeFilterCount}</span>
              )}
            </button>

            <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
              className="px-4 py-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-sm outline-none">
              <option value="-rating">Top Rated</option>
              <option value="-createdAt">Newest</option>
              <option value="roomTypes.price">Price: Low to High</option>
              <option value="-roomTypes.price">Price: High to Low</option>
              <option value="-reviewCount">Most Reviewed</option>
            </select>
          </div>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-8 p-6 bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-lg">Filters</h3>
              <button onClick={clearFilters} className="text-sm text-primary-600 hover:text-primary-700">Clear all</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-surface-700 dark:text-surface-300">Type</label>
                <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-sm outline-none">
                  <option value="">All</option>
                  <option value="boys">Boys</option>
                  <option value="girls">Girls</option>
                  <option value="coed">Co-ed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-surface-700 dark:text-surface-300">Min Price (₹/mo)</label>
                <input type="number" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} placeholder="0"
                  className="w-full p-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-sm outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-surface-700 dark:text-surface-300">Max Price (₹/mo)</label>
                <input type="number" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} placeholder="50000"
                  className="w-full p-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-sm outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-surface-700 dark:text-surface-300">Min Rating</label>
                <select value={filters.rating} onChange={(e) => setFilters({ ...filters, rating: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-sm outline-none">
                  <option value="">Any</option>
                  <option value="4">4+ Stars</option>
                  <option value="3">3+ Stars</option>
                  <option value="2">2+ Stars</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-surface-700 dark:text-surface-300">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {amenitiesList.map((a) => (
                  <button key={a} onClick={() => toggleAmenity(a)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${filters.amenities.includes(a) ? 'bg-primary-500 text-white' : 'bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-300 hover:bg-surface-200 dark:hover:bg-surface-600'}`}>
                    {a.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => { setFilters({ ...filters, page: 1 }); fetchHostels(); setShowFilters(false); }}
              className="mt-4 btn-gradient !py-2.5 !px-6 !rounded-xl">
              Apply Filters
            </button>
          </motion.div>
        )}

        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-surface-500 text-sm">{loading ? 'Searching...' : `${total} hostels found`}</p>
        </div>

        {/* Results grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-surface-800 rounded-2xl overflow-hidden">
                <div className="aspect-[4/3] skeleton" />
                <div className="p-4 space-y-3">
                  <div className="h-5 skeleton rounded-lg w-3/4" />
                  <div className="h-4 skeleton rounded-lg w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : hostels.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-display text-xl font-semibold text-surface-900 dark:text-white mb-2">No hostels found</h3>
            <p className="text-surface-500 mb-6">Try adjusting your filters or search term</p>
            <button onClick={clearFilters} className="btn-gradient !py-2.5 !px-6 !rounded-xl">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {hostels.map((hostel) => (
              <HostelCard key={hostel._id} hostel={hostel} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            {[...Array(totalPages)].map((_, i) => (
              <button key={i} onClick={() => setFilters({ ...filters, page: i + 1 })}
                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${filters.page === i + 1 ? 'bg-primary-500 text-white' : 'bg-white dark:bg-surface-800 text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700 border border-surface-200 dark:border-surface-700'}`}>
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
