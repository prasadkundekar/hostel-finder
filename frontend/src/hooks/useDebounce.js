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
  const [isWaiting, setIsWaiting] = useState(false);

  return (...args) => {
    setIsWaiting(true);
    const timeoutId = setTimeout(() => {
      callback(...args);
      setIsWaiting(false);
    }, delay);

    return () => clearTimeout(timeoutId);
  };
};
