import { useState, useEffect } from 'react';

export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

export const useDebounceCallback = (callback, delay = 500) => {
  return (...args) => {
    const timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);

    return () => clearTimeout(timeoutId);
  };
};
