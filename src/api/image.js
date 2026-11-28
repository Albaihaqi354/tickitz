const BASE_URL = (import.meta.env.VITE_DB_BASE_URL || `http://${window.location.hostname}:5000`).replace(/\/$/, '');
const TMDB_IMAGE_BASE = import.meta.env.VITE_TMDB_IMAGE_BASE || 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

// Poster/thumbnail — gunakan w500 untuk performa lebih baik
export const getImageUrl = (url, fallback = '/fallback.jpg') => {
    if (!url) return fallback;
    if (url.startsWith('http')) return url;
    // Path relatif TMDB selalu diawali '/' dan panjang ~20 karakter (bukan path lokal /profile atau /movie)
    if (url.startsWith('/') && !url.startsWith('/profile') && !url.startsWith('/movie')) {
        return `${TMDB_IMAGE_BASE}${url}`;
    }
    return `${BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
};

// Backdrop (hero/banner) — gunakan resolusi original
export const getBackdropUrl = (url, fallback = '/fallback.jpg') => {
    if (!url) return fallback;
    if (url.startsWith('http')) return url;
    if (url.startsWith('/') && !url.startsWith('/profile') && !url.startsWith('/movie')) {
        return `${TMDB_BACKDROP_BASE}${url}`;
    }
    return `${BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
};
