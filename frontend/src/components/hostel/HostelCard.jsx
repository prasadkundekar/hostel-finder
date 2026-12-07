import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiOutlineHeart,
  HiHeart,
  HiStar,
  HiOutlineLocationMarker,
  HiOutlineShieldCheck,
  HiOutlineScale,
  HiOutlineArrowRight,
} from 'react-icons/hi';
import { useAuth } from '../../hooks/useAuth';
import { favoriteService } from '../../services/favoriteService';
import { resolveHostelImage, handleImageError } from '../../utils/media';
import { getAmenityMeta } from '../../utils/amenities';
import { toggleCompareId, useCompareIds } from '../../utils/compareStorage';
import toast from 'react-hot-toast';

const typeStyles = {
  boys: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800',
  girls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800',
  coed: 'bg-primary-50 text-primary-700 border-primary-200 dark:bg-primary-900/30 dark:text-primary-300 dark:border-primary-800',
};

const HostelCard = ({ hostel, initialFavorited = false, onFavoriteChange }) => {
  const { user } = useAuth();
  const [favoritedOverride, setFavoritedOverride] = useState(null);
  const [imgIdx, setImgIdx] = useState(0);
  const compareIds = useCompareIds();

  const isFav = favoritedOverride !== null ? favoritedOverride : initialFavorited;
  const isCompared = compareIds.includes(hostel._id);

  const minPrice =
    hostel.roomTypes?.length > 0 ? Math.min(...hostel.roomTypes.map((r) => r.price)) : 0;
  const occupancy =
    hostel.totalBeds > 0
      ? Math.min(100, Math.round((hostel.occupiedBeds / hostel.totalBeds) * 100))
      : 0;

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please sign in to save hostels');
      return;
    }
    try {
      const { data } = await favoriteService.toggle(hostel._id);
      setFavoritedOverride(data.isFavorited);
      toast.success(data.message);
      onFavoriteChange?.(hostel._id, data.isFavorited);
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleCompareId(hostel._id);
    if (res.limitReached) {
      toast.error('You can compare up to 3 hostels at a time');
      return;
    }
    toast.success(res.added ? 'Added to compare' : 'Removed from compare');
  };

  return (
    <article className="group flex flex-col h-full rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 overflow-hidden shadow-xs hover:shadow-md hover:border-surface-300 dark:hover:border-surface-700 transition-all duration-200">
      <Link to={`/hostel/${hostel._id}`} className="flex flex-col flex-1">
        {/* Image Container */}
        <div className="relative aspect-[4/3] bg-surface-100 dark:bg-surface-800 overflow-hidden">
          <img
            src={resolveHostelImage(hostel.images?.[imgIdx])}
            alt={hostel.name}
            loading="lazy"
            onError={handleImageError}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-950/60 via-transparent to-surface-950/15 pointer-events-none" />

          {/* Top Bar */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize border bg-white/95 backdrop-blur-xs ${
                  typeStyles[hostel.type] || 'bg-white text-surface-700 border-surface-200'
                }`}
              >
                {hostel.type === 'coed' ? 'Co-ed' : hostel.type}
              </span>
              {hostel.isVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-semibold shadow-xs">
                  <HiOutlineShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCompare}
                aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
                title={isCompared ? 'Remove from comparison' : 'Compare hostel'}
                className={`p-2 rounded-full backdrop-blur-xs transition-colors shadow-xs ${
                  isCompared
                    ? 'bg-primary-600 text-white'
                    : 'bg-white/90 dark:bg-surface-900/90 text-surface-700 dark:text-surface-200 hover:bg-white'
                }`}
              >
                <HiOutlineScale className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleFavorite}
                aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                title={isFav ? 'Remove from favorites' : 'Save hostel'}
                className="p-2 rounded-full bg-white/90 dark:bg-surface-900/90 backdrop-blur-xs text-surface-700 dark:text-surface-200 hover:bg-white transition-colors shadow-xs"
              >
                {isFav ? (
                  <HiHeart className="w-4 h-4 text-red-500" />
                ) : (
                  <HiOutlineHeart className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Image Carousel Dots */}
          {hostel.images?.length > 1 && (
            <div className="absolute bottom-3 left-3 flex gap-1.5">
              {hostel.images.slice(0, 4).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`View photo ${i + 1}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImgIdx(i);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    i === imgIdx ? 'bg-white w-5' : 'bg-white/60 w-1.5 hover:bg-white/90'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Price Pill */}
          <div className="absolute bottom-3 right-3 px-3 py-1 rounded-xl bg-white/95 dark:bg-surface-900/95 shadow-sm">
            <span className="font-display text-base font-bold text-surface-900 dark:text-white">
              ₹{minPrice.toLocaleString()}
            </span>
            <span className="text-xs text-surface-500">/mo</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-display font-bold text-base text-surface-900 dark:text-white leading-snug line-clamp-1 group-hover:text-primary-600 transition-colors">
              {hostel.name}
            </h3>
            <div className="flex items-center gap-1 shrink-0 text-sm">
              <HiStar className="w-4 h-4 text-amber-500" />
              <span className="font-semibold text-surface-900 dark:text-white">
                {hostel.rating ? hostel.rating.toFixed(1) : 'New'}
              </span>
              <span className="text-xs text-surface-500">({hostel.reviewCount || 0})</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-surface-500 dark:text-surface-400 text-xs mb-3.5">
            <HiOutlineLocationMarker className="w-4 h-4 shrink-0 text-surface-400" />
            <span className="line-clamp-1">
              {hostel.address?.street}, {hostel.address?.city}
            </span>
          </div>

          {/* Amenities */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {hostel.amenities?.slice(0, 3).map((key) => {
              const meta = getAmenityMeta(key);
              const Icon = meta.icon;
              return (
                <span
                  key={key}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300 font-medium"
                >
                  <Icon className="w-3.5 h-3.5 text-surface-500" />
                  {meta.shortLabel}
                </span>
              );
            })}
            {hostel.amenities?.length > 3 && (
              <span className="text-xs px-2.5 py-1 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium">
                +{hostel.amenities.length - 3} more
              </span>
            )}
          </div>

          {/* Footer Meta */}
          <div className="mt-auto pt-3 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between text-xs">
            {hostel.totalBeds > 0 ? (
              <span className="text-surface-500 dark:text-surface-400">
                {Math.max(0, hostel.totalBeds - hostel.occupiedBeds)} beds open ({occupancy}% full)
              </span>
            ) : (
              <span className="text-surface-500">Multiple room options</span>
            )}
            <span className="inline-flex items-center gap-1 font-semibold text-primary-600 dark:text-primary-400 group-hover:translate-x-0.5 transition-transform">
              View details <HiOutlineArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
};

export default HostelCard;
