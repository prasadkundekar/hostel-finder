import { useState, useEffect } from 'react';
import { favoriteService } from '../services/favoriteService';
import HostelCard from '../components/hostel/HostelCard';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadFavorites(); }, []);

  const loadFavorites = async () => {
    try {
      const { data } = await favoriteService.getMy();
      setFavorites(data.favorites);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white mb-2">Saved Hostels ❤️</h1>
          <p className="text-surface-500 mb-8">Your favorite hostels in one place</p>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-surface-800 rounded-2xl overflow-hidden">
                  <div className="aspect-[4/3] skeleton" />
                  <div className="p-4 space-y-3"><div className="h-5 skeleton rounded-lg w-3/4" /><div className="h-4 skeleton rounded-lg w-1/2" /></div>
                </div>
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">💔</div>
              <h3 className="font-display text-xl font-semibold mb-2">No favorites yet</h3>
              <p className="text-surface-500 mb-4">Start exploring and save hostels you love</p>
              <Link to="/search" className="btn-gradient !py-2.5 !px-6 !rounded-xl">Explore Hostels</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favorites.map((f) => (
                <HostelCard key={f._id} hostel={f.hostel} onFavoriteChange={loadFavorites} />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Favorites;
