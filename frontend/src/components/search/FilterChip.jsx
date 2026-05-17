import { Badge } from '../common/Badge';
import { HiOutlineX } from 'react-icons/hi';

export const FilterChip = ({ label, onRemove, variant = 'primary' }) => {
  return (
    <div className="flex items-center gap-2">
      <Badge variant={variant} size="md">
        {label}
      </Badge>
      <button
        onClick={onRemove}
        className="p-1 rounded-full hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors"
      >
        <HiOutlineX className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export const ActiveFilters = ({ filters, onRemoveFilter, onClearAll }) => {
  if (Object.keys(filters).length === 0) return null;

  const filterLabels = {
    location: `📍 ${filters.location}`,
    checkIn: `📅 ${filters.checkIn}`,
    type: `🏠 ${filters.type}`,
    minRating: `⭐ ${filters.minRating}+`,
    amenities: filters.amenities?.map(a => a),
  };

  return (
    <div className="flex items-center gap-2 flex-wrap p-4 bg-surface-50 dark:bg-surface-800/50 rounded-xl">
      {Object.entries(filterLabels).map(([key, value]) => {
        if (!value || (Array.isArray(value) && value.length === 0)) return null;
        return (
          <div key={key}>
            {Array.isArray(value) ? (
              value.map((v, i) => (
                <FilterChip
                  key={i}
                  label={v}
                  onRemove={() => onRemoveFilter(key, v)}
                />
              ))
            ) : (
              <FilterChip label={value} onRemove={() => onRemoveFilter(key)} />
            )}
          </div>
        );
      })}
      {Object.keys(filters).length > 0 && (
        <button
          onClick={onClearAll}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Clear all
        </button>
      )}
    </div>
  );
};
