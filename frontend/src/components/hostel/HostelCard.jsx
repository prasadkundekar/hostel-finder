import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineHeart, HiHeart, HiOutlineStar, HiOutlineLocationMarker } from 'react-icons/hi';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { favoriteService } from '../../services/favoriteService';
import toast from 'react-hot-toast';

const amenityIcons = {
  wifi: '📶', ac: '❄️', food: '🍽️', laundry: '👕', parking: '🅿️', gym: '💪',
  library: '📚', cctv: '📹', power_backup: '🔋', hot_water: '🚿', study_room: '📖',
  attached_bathroom: '🚿', tv: '📺', medical: '🏥',
};

const HostelCard = ({ hostel, onFavoriteChange }) => {
  const { user } = useAuth();
  const [isFav, setIsFav] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);

  const minPrice = hostel.roomTypes?.length > 0 ? Math.min(...hostel.roomTypes.map((r) => r.price)) : 0;
  const occupancy = hostel.totalBeds > 0 ? Math.round((hostel.occupiedBeds / hostel.totalBeds) * 100) : 0;
  const occupancyColor = occupancy > 80 ? 'bg-red-500' : occupancy > 50 ? 'bg-amber-500' : 'bg-green-500';

  const handleFavorite = async (e) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { toast.error('Please login to save favorites'); return; }
    try {
      const { data } = await favoriteService.toggle(hostel._id);
      setIsFav(data.isFavorited);
      toast.success(data.message);
      if (onFavoriteChange) onFavoriteChange();
    } catch { toast.error('Failed to update favorite'); }
  };

  const typeColors = {
    boys: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    girls: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
    coed: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  };

  return (
    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.3 }} className="group">
      <Link to={`/hostel/${hostel._id}`} className="block">
        <div className="bg-white dark:bg-surface-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-surface-200/50 dark:border-surface-700/50">
          {/* Image */}
          <div className="relative aspect-[4/3] overflow-hidden">
            <img src={hostel.images?.[imgIdx] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'} alt={hostel.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800'; }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            {/* Top row: Type + Favorite */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize backdrop-blur-sm ${typeColors[hostel.type] || 'bg-surface-100 text-surface-700'}`}>
                {hostel.type}
              </span>
              <button onClick={handleFavorite}
                className="p-2 rounded-full bg-white/80 dark:bg-surface-900/80 backdrop-blur-sm hover:bg-white dark:hover:bg-surface-900 transition-all hover:scale-110">
                {isFav ? <HiHeart className="w-5 h-5 text-red-500" /> : <HiOutlineHeart className="w-5 h-5 text-surface-700 dark:text-surface-200" />}
              </button>
            </div>

            {/* Bottom row: Verified + Price (no overlap) */}
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
              {hostel.isVerified ? (
                <span className="px-2.5 py-1 rounded-full bg-green-500/90 text-white text-xs font-medium backdrop-blur-sm">✓ Verified</span>
              ) : <span />}
              <div className="px-3 py-1.5 rounded-xl bg-white/90 dark:bg-surface-900/90 backdrop-blur-sm">
                <span className="text-lg font-bold text-primary-600">₹{minPrice.toLocaleString()}</span>
                <span className="text-xs text-surface-500">/mo</span>
              </div>
            </div>

            {/* Image dots - centered above bottom row */}
            {hostel.images?.length > 1 && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex gap-1">
                {hostel.images.slice(0, 4).map((_, i) => (
                  <button key={i} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setImgIdx(i); }}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${i === imgIdx ? 'bg-white w-4' : 'bg-white/60'}`} />
                ))}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <h3 className="font-display font-semibold text-lg text-surface-900 dark:text-white leading-tight line-clamp-1">{hostel.name}</h3>
              <div className="flex items-center gap-1 shrink-0">
                <HiOutlineStar className="w-4 h-4 text-accent-500 fill-accent-500" />
                <span className="text-sm font-semibold">{hostel.rating?.toFixed(1) || '0.0'}</span>
                <span className="text-xs text-surface-500">({hostel.reviewCount || 0})</span>
              </div>
            </div>

            <div className="flex items-center gap-1 text-surface-500 text-sm mb-3">
              <HiOutlineLocationMarker className="w-4 h-4 shrink-0" />
              <span className="line-clamp-1">{hostel.address?.street}, {hostel.address?.city}</span>
            </div>

            {/* Occupancy bar */}
            {hostel.totalBeds > 0 && (
              <div className="mb-3">
                <div className="flex justify-between text-xs text-surface-500 mb-1">
                  <span>Occupancy</span>
                  <span>{occupancy}%</span>
                </div>
                <div className="occupancy-bar">
                  <div className={`occupancy-fill ${occupancyColor}`} style={{ width: `${occupancy}%` }} />
                </div>
              </div>
            )}

            {/* Amenities preview */}
            <div className="flex flex-wrap gap-1.5">
              {hostel.amenities?.slice(0, 4).map((a) => (
                <span key={a} className="text-xs px-2 py-1 rounded-lg bg-surface-100 dark:bg-surface-700/50 text-surface-600 dark:text-surface-300">
                  {amenityIcons[a] || '•'} {a.replace('_', ' ')}
                </span>
              ))}
              {hostel.amenities?.length > 4 && (
                <span className="text-xs px-2 py-1 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-600 font-medium">
                  +{hostel.amenities.length - 4}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default HostelCard;
