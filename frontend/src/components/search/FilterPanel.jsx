import { useState } from 'react';
import { motion } from 'framer-motion';
import { Input } from '../common/Input';
import { Badge } from '../common/Badge';

const amenityOptions = [
  { id: 'wifi', label: '📶 WiFi', icon: '📶' },
  { id: 'ac', label: '❄️ AC', icon: '❄️' },
  { id: 'food', label: '🍽️ Meals', icon: '🍽️' },
  { id: 'laundry', label: '👕 Laundry', icon: '👕' },
  { id: 'parking', label: '🅿️ Parking', icon: '🅿️' },
  { id: 'gym', label: '💪 Gym', icon: '💪' },
  { id: 'library', label: '📚 Library', icon: '📚' },
  { id: 'cctv', label: '📹 CCTV', icon: '📹' },
];

export const FilterPanel = ({ onFilterChange, filters = {} }) => {
  const [minPrice, setMinPrice] = useState(filters.minPrice || 0);
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || 10000);
  const [hostelType, setHostelType] = useState(filters.type || '');
  const [selectedAmenities, setSelectedAmenities] = useState(filters.amenities || []);
  const [minRating, setMinRating] = useState(filters.minRating || 0);

  const handleAmenityToggle = (amenityId) => {
    const updated = selectedAmenities.includes(amenityId)
      ? selectedAmenities.filter(id => id !== amenityId)
      : [...selectedAmenities, amenityId];
    setSelectedAmenities(updated);
    onFilterChange({ ...filters, amenities: updated });
  };

  const handlePriceChange = () => {
    onFilterChange({ ...filters, minPrice, maxPrice });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-6 bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 space-y-6"
    >
      {/* Price Range */}
      <div>
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Price Range</h3>
        <div className="space-y-4">
          <Input
            label="Min Price"
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(Number(e.target.value))}
            onBlur={handlePriceChange}
          />
          <Input
            label="Max Price"
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            onBlur={handlePriceChange}
          />
          <div className="text-sm text-surface-600 dark:text-surface-400">
            ₹{minPrice} - ₹{maxPrice}
          </div>
        </div>
      </div>

      {/* Hostel Type */}
      <div>
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Hostel Type</h3>
        <div className="space-y-2">
          {['Boys', 'Girls', 'Coed'].map(type => (
            <label key={type} className="flex items-center gap-3 cursor-pointer">
              <input
                type="radio"
                name="type"
                value={type.toLowerCase()}
                checked={hostelType === type.toLowerCase()}
                onChange={(e) => {
                  setHostelType(e.target.value);
                  onFilterChange({ ...filters, type: e.target.value });
                }}
                className="rounded"
              />
              <span className="text-sm text-surface-700 dark:text-surface-300">{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Min Rating</h3>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(rating => (
            <button
              key={rating}
              onClick={() => {
                setMinRating(rating);
                onFilterChange({ ...filters, minRating: rating });
              }}
              className={`px-3 py-2 rounded-lg transition-colors ${
                minRating === rating
                  ? 'bg-primary-500 text-white'
                  : 'bg-surface-100 dark:bg-surface-700 text-surface-600'
              }`}
            >
              ⭐ {rating}
            </button>
          ))}
        </div>
      </div>

      {/* Amenities */}
      <div>
        <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Amenities</h3>
        <div className="flex flex-wrap gap-2">
          {amenityOptions.map(amenity => (
            <button
              key={amenity.id}
              onClick={() => handleAmenityToggle(amenity.id)}
              className={`px-3 py-2 rounded-xl transition-all ${
                selectedAmenities.includes(amenity.id)
                  ? 'bg-primary-500 text-white'
                  : 'bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-300 hover:bg-surface-200'
              }`}
            >
              {amenity.label}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
