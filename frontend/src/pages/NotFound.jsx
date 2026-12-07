import { Link } from 'react-router-dom';
import { HiOutlineSearch, HiOutlineHome, HiOutlineOfficeBuilding } from 'react-icons/hi';
import { Button } from '../components/common';

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 px-4">
    <div className="text-center max-w-md">
      <div className="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center mx-auto mb-6">
        <HiOutlineOfficeBuilding className="w-8 h-8" />
      </div>
      <p className="font-display text-6xl font-extrabold text-surface-900 dark:text-white mb-2">404</p>
      <h1 className="font-display text-xl font-bold text-surface-800 dark:text-surface-200 mb-2">
        Page not found
      </h1>
      <p className="text-sm text-surface-500 dark:text-surface-400 mb-8">
        The page you requested does not exist or may have been moved.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/">
          <Button size="lg" className="w-full sm:w-auto">
            <HiOutlineHome className="w-4 h-4" />
            Go Home
          </Button>
        </Link>
        <Link to="/search">
          <Button variant="outline" size="lg" className="w-full sm:w-auto">
            <HiOutlineSearch className="w-4 h-4" />
            Explore Hostels
          </Button>
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
