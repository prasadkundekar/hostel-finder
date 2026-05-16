import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 px-4">
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
      <div className="text-8xl mb-4">🏚️</div>
      <h1 className="font-display text-6xl font-black gradient-text mb-4">404</h1>
      <p className="text-xl text-surface-600 dark:text-surface-300 mb-2">Page Not Found</p>
      <p className="text-surface-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-gradient !py-3 !px-8 !rounded-xl">Go Home</Link>
    </motion.div>
  </div>
);

export default NotFound;
