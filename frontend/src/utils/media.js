// Curated local SVG fallback so broken external images never render broken icons
export const HOSTEL_FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" fill="none">
      <rect width="800" height="600" fill="#E2E8F0"/>
      <rect x="220" y="170" width="360" height="270" rx="16" fill="#CBD5E1"/>
      <rect x="255" y="210" width="75" height="65" rx="8" fill="#F8FAFC"/>
      <rect x="362" y="210" width="75" height="65" rx="8" fill="#F8FAFC"/>
      <rect x="470" y="210" width="75" height="65" rx="8" fill="#F8FAFC"/>
      <rect x="255" y="305" width="75" height="65" rx="8" fill="#F8FAFC"/>
      <rect x="362" y="320" width="75" height="120" rx="8" fill="#94A3B8"/>
      <rect x="470" y="305" width="75" height="65" rx="8" fill="#F8FAFC"/>
      <text x="400" y="495" text-anchor="middle" font-family="Inter, sans-serif" font-size="22" font-weight="600" fill="#475569">HostelHub Property</text>
    </svg>`
  );

export const HERO_BANNER_IMAGE =
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1600&q=80';

export const AUTH_COVER_IMAGE =
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80';

export const CITY_IMAGES = {
  Pune: 'https://images.unsplash.com/photo-1664134654088-a68149c2ed5b?auto=format&fit=crop&w=900&q=80',
  Mumbai: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=900&q=80',
  Bangalore: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=900&q=80',
  Delhi: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80',
  Hyderabad: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=900&q=80',
};

const BROKEN_IMAGE_REPLACEMENTS = {
  'photo-1590490360182-c33d955e1742':
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
};

export const resolveHostelImage = (url) => {
  if (!url) return HOSTEL_FALLBACK_IMAGE;
  for (const [brokenKey, replacement] of Object.entries(BROKEN_IMAGE_REPLACEMENTS)) {
    if (url.includes(brokenKey)) return replacement;
  }
  return url;
};

export const handleImageError = (event) => {
  const target = event.currentTarget;
  if (target.dataset.fallbackApplied) return;
  target.dataset.fallbackApplied = 'true';
  target.src = HOSTEL_FALLBACK_IMAGE;
};
