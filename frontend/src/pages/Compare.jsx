import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  HiStar,
  HiOutlineLocationMarker,
  HiOutlineCheck,
  HiOutlineX,
  HiOutlineArrowLeft,
  HiOutlineScale,
  HiOutlineShieldCheck,
} from 'react-icons/hi';
import { hostelService } from '../services';
import { EmptyState, Button } from '../components/common';
import { resolveHostelImage, handleImageError } from '../utils/media';
import { getAmenityMeta } from '../utils/amenities';
import { useCompareIds, toggleCompareId, clearCompareIds } from '../utils/compareStorage';

const ALL_AMENITY_KEYS = [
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
  'tv',
  'refrigerator',
  'water_purifier',
  'medical',
];

const Compare = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const storedIds = useCompareIds();

  const urlIds = searchParams.get('ids')?.split(',').filter(Boolean) || [];
  const activeIds = urlIds.length >= 2 ? urlIds.slice(0, 3) : storedIds.slice(0, 3);
  const idsKey = activeIds.join(',');

  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(activeIds.length >= 2);

  useEffect(() => {
    const ids = idsKey ? idsKey.split(',').filter(Boolean) : [];
    if (ids.length < 2) return;

    let active = true;
    Promise.all(ids.map((id) => hostelService.getOne(id)))
      .then((results) => {
        if (active) setHostels(results.map((r) => r.data.hostel));
      })
      .catch(console.error)
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idsKey]);

  const handleRemove = (id) => {
    toggleCompareId(id);
    const remaining = activeIds.filter((x) => x !== id);
    if (urlIds.length > 0) {
      setSearchParams(remaining.length ? { ids: remaining.join(',') } : {}, { replace: true });
    }
    setHostels((prev) => prev.filter((h) => h._id !== id));
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-600/20 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (activeIds.length < 2 || hostels.length < 2) {
    return (
      <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950 px-4 py-16">
        <div className="max-w-xl mx-auto">
          <EmptyState
            icon={HiOutlineScale}
            title="Select at least 2 hostels to compare"
            description="Click the compare scale icon on any hostel card in Explore Hostels to shortlist up to 3 properties side by side."
            actionLabel="Explore Hostels"
            actionPath="/search"
          />
        </div>
      </div>
    );
  }

  const minPrice = (h) => (h.roomTypes?.length ? Math.min(...h.roomTypes.map((r) => r.price)) : 0);
  const lowestPrice = Math.min(...hostels.map(minPrice));
  const highestRating = Math.max(...hostels.map((h) => h.rating || 0));

  return (
    <div className="min-h-screen pt-20 pb-16 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-surface-600 dark:text-surface-300 hover:text-primary-600 mb-2"
            >
              <HiOutlineArrowLeft className="w-4 h-4" /> Back to Explore Hostels
            </Link>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
              Compare Hostels
            </h1>
            <p className="text-sm text-surface-500 mt-1">
              Side-by-side breakdown of {hostels.length} shortlisted properties
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              clearCompareIds();
              setSearchParams({}, { replace: true });
              setHostels([]);
            }}
          >
            Clear Shortlist
          </Button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 shadow-xs">
          <table className="w-full text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-800/50">
                <th className="text-left p-5 font-display font-bold text-surface-700 dark:text-surface-200 w-44">
                  Feature
                </th>
                {hostels.map((h) => (
                  <th key={h._id} className="p-5 text-left align-top">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => handleRemove(h._id)}
                        aria-label={`Remove ${h.name} from comparison`}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 text-surface-700 hover:bg-white shadow-xs"
                      >
                        <HiOutlineX className="w-4 h-4" />
                      </button>
                      <Link to={`/hostel/${h._id}`} className="block">
                        <img
                          src={resolveHostelImage(h.images?.[0])}
                          alt={h.name}
                          onError={handleImageError}
                          className="w-full h-36 object-cover rounded-xl mb-3"
                        />
                        <p className="font-display font-bold text-base text-surface-900 dark:text-white hover:text-primary-600 transition-colors">
                          {h.name}
                        </p>
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-surface-200 dark:divide-surface-800">
              <tr>
                <td className="p-4 font-semibold text-surface-700 dark:text-surface-300">Location</td>
                {hostels.map((h) => (
                  <td key={h._id} className="p-4 text-surface-600 dark:text-surface-300">
                    <span className="inline-flex items-center gap-1.5">
                      <HiOutlineLocationMarker className="w-4 h-4 text-surface-400" />
                      {h.address?.street}, {h.address?.city}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-surface-700 dark:text-surface-300">Category</td>
                {hostels.map((h) => (
                  <td key={h._id} className="p-4 capitalize font-medium text-surface-900 dark:text-white">
                    {h.type === 'coed' ? 'Co-ed' : h.type}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-surface-700 dark:text-surface-300">Rating</td>
                {hostels.map((h) => (
                  <td key={h._id} className="p-4">
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        h.rating === highestRating
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-surface-900 dark:text-white'
                      }`}
                    >
                      <HiStar className="w-4 h-4 text-amber-500" />
                      {h.rating?.toFixed(1) || 'New'}
                      <span className="text-xs font-normal text-surface-500">({h.reviewCount || 0})</span>
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-surface-700 dark:text-surface-300">
                  Starting Rent
                </td>
                {hostels.map((h) => {
                  const p = minPrice(h);
                  return (
                    <td key={h._id} className="p-4">
                      <span
                        className={`font-display text-lg font-bold ${
                          p === lowestPrice
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-surface-900 dark:text-white'
                        }`}
                      >
                        ₹{p.toLocaleString()}
                      </span>
                      <span className="text-xs text-surface-500">/mo</span>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-surface-700 dark:text-surface-300">
                  Room Options
                </td>
                {hostels.map((h) => (
                  <td key={h._id} className="p-4 space-y-1 text-xs text-surface-600 dark:text-surface-300">
                    {h.roomTypes?.map((r) => (
                      <div key={r.type} className="capitalize">
                        <span className="font-semibold">{r.type}:</span> ₹{r.price.toLocaleString()}/mo ({r.available} open)
                      </div>
                    ))}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-surface-700 dark:text-surface-300">
                  Verification
                </td>
                {hostels.map((h) => (
                  <td key={h._id} className="p-4">
                    {h.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <HiOutlineShieldCheck className="w-4 h-4" /> Verified
                      </span>
                    ) : (
                      <span className="text-xs text-surface-400">Pending</span>
                    )}
                  </td>
                ))}
              </tr>

              {ALL_AMENITY_KEYS.map((key) => {
                if (!hostels.some((h) => h.amenities?.includes(key))) return null;
                const meta = getAmenityMeta(key);
                const Icon = meta.icon;
                return (
                  <tr key={key}>
                    <td className="p-4 font-medium text-surface-700 dark:text-surface-300">
                      <span className="inline-flex items-center gap-2">
                        <Icon className="w-4 h-4 text-surface-400" />
                        {meta.shortLabel}
                      </span>
                    </td>
                    {hostels.map((h) => (
                      <td key={h._id} className="p-4">
                        {h.amenities?.includes(key) ? (
                          <HiOutlineCheck className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <HiOutlineX className="w-5 h-5 text-surface-300 dark:text-surface-700" />
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>

            <tfoot>
              <tr className="border-t border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-800/50">
                <td className="p-4" />
                {hostels.map((h) => (
                  <td key={h._id} className="p-4">
                    <Link to={`/hostel/${h._id}`}>
                      <Button size="sm" className="w-full">
                        View Hostel
                      </Button>
                    </Link>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Compare;
