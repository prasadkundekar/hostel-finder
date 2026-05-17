import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineStar, HiOutlineLocationMarker, HiOutlineCheck, HiOutlineX, HiOutlineArrowLeft } from 'react-icons/hi';
import { hostelService } from '../services/hostelService';

const amenityLabels = {
  wifi: '📶 WiFi', ac: '❄️ AC', food: '🍽️ Meals', laundry: '👕 Laundry',
  parking: '🅿️ Parking', gym: '💪 Gym', library: '📚 Library', cctv: '📹 CCTV',
  power_backup: '🔋 Backup', hot_water: '🚿 Hot Water', study_room: '📖 Study Room',
  attached_bathroom: '🛁 Attached Bath', tv: '📺 TV', refrigerator: '🧊 Fridge',
  water_purifier: '💧 RO Water', medical: '🏥 Medical',
};

const allAmenityKeys = Object.keys(amenityLabels);

const Compare = () => {
  const [searchParams] = useSearchParams();
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = searchParams.get('ids')?.split(',').filter(Boolean) || [];
    if (ids.length < 2) { setLoading(false); return; }
    Promise.all(ids.slice(0, 3).map(id => hostelService.getOne(id)))
      .then(results => setHostels(results.map(r => r.data.hostel)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [searchParams]);

  if (loading) return (
    <div className="min-h-screen pt-20 flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
    </div>
  );

  if (hostels.length < 2) return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">⚖️</div>
        <h2 className="font-display text-2xl font-bold mb-2">Compare Hostels</h2>
        <p className="text-surface-500 mb-6">Select at least 2 hostels from the search page to compare.</p>
        <Link to="/search" className="btn-gradient !py-2.5 !px-6 !rounded-xl">Browse Hostels</Link>
      </div>
    </div>
  );

  const minPrice = (h) => h.roomTypes?.length ? Math.min(...h.roomTypes.map(r => r.price)) : 0;
  const lowestPrice = Math.min(...hostels.map(minPrice));
  const highestRating = Math.max(...hostels.map(h => h.rating || 0));

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/search" className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 mb-4">
            <HiOutlineArrowLeft className="w-4 h-4" /> Back to Search
          </Link>
          <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white mb-2">Compare Hostels</h1>
          <p className="text-surface-500 mb-8">Side-by-side comparison of {hostels.length} hostels</p>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-4 bg-surface-100 dark:bg-surface-800 rounded-tl-xl font-semibold w-40">Feature</th>
                  {hostels.map(h => (
                    <th key={h._id} className="p-4 bg-surface-100 dark:bg-surface-800 last:rounded-tr-xl">
                      <Link to={`/hostel/${h._id}`} className="block">
                        <img src={h.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400'} alt={h.name}
                          className="w-full h-32 object-cover rounded-xl mb-3" />
                        <p className="font-display font-bold text-base text-surface-900 dark:text-white hover:text-primary-600 transition-colors">{h.name}</p>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-200 dark:divide-surface-700">
                <tr className="bg-white dark:bg-surface-900">
                  <td className="p-4 font-medium text-surface-700 dark:text-surface-300">Location</td>
                  {hostels.map(h => (
                    <td key={h._id} className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1 text-surface-600 dark:text-surface-300">
                        <HiOutlineLocationMarker className="w-4 h-4" /> {h.address?.city}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-surface-700 dark:text-surface-300">Type</td>
                  {hostels.map(h => <td key={h._id} className="p-4 text-center capitalize font-medium">{h.type}</td>)}
                </tr>
                <tr className="bg-white dark:bg-surface-900">
                  <td className="p-4 font-medium text-surface-700 dark:text-surface-300">Rating</td>
                  {hostels.map(h => (
                    <td key={h._id} className="p-4 text-center">
                      <span className={`inline-flex items-center gap-1 font-bold ${h.rating === highestRating ? 'text-green-600' : ''}`}>
                        <HiOutlineStar className="w-4 h-4 text-accent-500 fill-accent-500" />
                        {h.rating?.toFixed(1)} <span className="text-xs font-normal text-surface-500">({h.reviewCount})</span>
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-surface-700 dark:text-surface-300">Starting Price</td>
                  {hostels.map(h => (
                    <td key={h._id} className="p-4 text-center">
                      <span className={`text-lg font-bold ${minPrice(h) === lowestPrice ? 'text-green-600' : 'text-primary-600'}`}>
                        ₹{minPrice(h).toLocaleString()}<span className="text-xs font-normal text-surface-500">/mo</span>
                      </span>
                    </td>
                  ))}
                </tr>
                <tr className="bg-white dark:bg-surface-900">
                  <td className="p-4 font-medium text-surface-700 dark:text-surface-300">Room Types</td>
                  {hostels.map(h => (
                    <td key={h._id} className="p-4 text-center">
                      {h.roomTypes?.map(r => (
                        <div key={r.type} className="text-xs mb-1 capitalize">{r.type}: ₹{r.price.toLocaleString()}</div>
                      ))}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-surface-700 dark:text-surface-300">Verified</td>
                  {hostels.map(h => (
                    <td key={h._id} className="p-4 text-center">
                      {h.isVerified ? <HiOutlineCheck className="w-5 h-5 text-green-500 mx-auto" /> : <HiOutlineX className="w-5 h-5 text-red-400 mx-auto" />}
                    </td>
                  ))}
                </tr>
                {allAmenityKeys.map(a => {
                  const anyHas = hostels.some(h => h.amenities?.includes(a));
                  if (!anyHas) return null;
                  return (
                    <tr key={a} className="even:bg-white even:dark:bg-surface-900">
                      <td className="p-4 font-medium text-surface-700 dark:text-surface-300">{amenityLabels[a]}</td>
                      {hostels.map(h => (
                        <td key={h._id} className="p-4 text-center">
                          {h.amenities?.includes(a)
                            ? <HiOutlineCheck className="w-5 h-5 text-green-500 mx-auto" />
                            : <HiOutlineX className="w-5 h-5 text-surface-300 mx-auto" />
                          }
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td className="p-4 bg-surface-100 dark:bg-surface-800 rounded-bl-xl"></td>
                  {hostels.map(h => (
                    <td key={h._id} className="p-4 bg-surface-100 dark:bg-surface-800 last:rounded-br-xl text-center">
                      <Link to={`/hostel/${h._id}`} className="btn-gradient !py-2.5 !px-6 !rounded-xl text-sm inline-block">
                        View Details
                      </Link>
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Compare;
