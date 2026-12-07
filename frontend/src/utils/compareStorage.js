import { useState, useEffect } from 'react';

const COMPARE_STORAGE_KEY = 'hostelhub_compare_ids';
const MAX_COMPARE_ITEMS = 3;

const readStoredIds = () => {
  try {
    const raw = localStorage.getItem(COMPARE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE_ITEMS) : [];
  } catch {
    return [];
  }
};

export const getCompareIds = () => readStoredIds();

export const toggleCompareId = (hostelId) => {
  const current = readStoredIds();
  const exists = current.includes(hostelId);
  let next;
  if (exists) {
    next = current.filter((id) => id !== hostelId);
  } else {
    if (current.length >= MAX_COMPARE_ITEMS) {
      return { ids: current, added: false, limitReached: true };
    }
    next = [...current, hostelId];
  }
  localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent('hostelhub:compare-changed', { detail: next }));
  return { ids: next, added: !exists, limitReached: false };
};

export const clearCompareIds = () => {
  localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify([]));
  window.dispatchEvent(new CustomEvent('hostelhub:compare-changed', { detail: [] }));
};

export const useCompareIds = () => {
  const [ids, setIds] = useState(() => readStoredIds());

  useEffect(() => {
    const onChange = (e) => {
      setIds(Array.isArray(e.detail) ? e.detail : readStoredIds());
    };
    const onStorage = (e) => {
      if (e.key === COMPARE_STORAGE_KEY) setIds(readStoredIds());
    };
    window.addEventListener('hostelhub:compare-changed', onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('hostelhub:compare-changed', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return ids;
};

