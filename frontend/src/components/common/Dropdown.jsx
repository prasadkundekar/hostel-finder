import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineChevronDown } from 'react-icons/hi';

export const Dropdown = ({
  trigger,
  items = [],
  onSelect,
  className = '',
  align = 'left',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const alignClasses = {
    left: 'left-0',
    right: 'right-0',
    center: 'left-1/2 -translate-x-1/2',
  };

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors"
      >
        {trigger}
        <HiOutlineChevronDown
          className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className={`
              absolute top-full mt-2 ${alignClasses[align]}
              min-w-48 bg-white dark:bg-surface-800
              border border-surface-200 dark:border-surface-700
              rounded-xl shadow-lg overflow-hidden z-50
            `}
          >
            {items.map((item, i) => (
              <button
                key={i}
                onClick={() => {
                  onSelect?.(item);
                  setIsOpen(false);
                }}
                className={`
                  w-full text-left px-4 py-2.5 transition-colors
                  ${item.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-surface-100 dark:hover:bg-surface-700'}
                  ${item.divider ? 'border-t border-surface-200 dark:border-surface-700 py-0' : ''}
                  ${item.className || ''}
                `}
                disabled={item.disabled}
              >
                {!item.divider && (
                  <span className="flex items-center gap-2">
                    {item.icon && <item.icon className="w-4 h-4" />}
                    {item.label}
                  </span>
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
