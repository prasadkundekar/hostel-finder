import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineSearch, HiOutlineHome } from 'react-icons/hi';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 px-4">
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
      {/* Animated buildings */}
      <div className="relative w-48 h-48 mx-auto mb-8">
        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 text-8xl">🏚️</motion.div>
        <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          className="absolute bottom-4 left-4 text-4xl opacity-40">🏠</motion.div>
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute bottom-4 right-4 text-4xl opacity-40">🏢</motion.div>
      </div>

      <h1 className="font-display text-7xl font-black gradient-text mb-4">404</h1>
      <p className="text-xl text-surface-600 dark:text-surface-300 mb-2 font-semibold">Page Not Found</p>
      <p className="text-surface-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/" className="btn-gradient !py-3 !px-8 !rounded-xl inline-flex items-center justify-center gap-2">
          <HiOutlineHome className="w-5 h-5" /> Go Home
        </Link>
        <Link to="/search" className="btn-outline !py-3 !px-8 !rounded-xl inline-flex items-center justify-center gap-2">
          <HiOutlineSearch className="w-5 h-5" /> Search Hostels
        </Link>
      </div>
    </motion.div>
  </div>
);

export default NotFound;
