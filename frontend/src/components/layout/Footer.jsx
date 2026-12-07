import { Link } from 'react-router-dom';
import {
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLocationMarker,
  HiOutlineOfficeBuilding,
} from 'react-icons/hi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const columns = [
    {
      title: 'Marketplace',
      links: [
        { label: 'Explore Hostels', path: '/search' },
        { label: 'Compare Hostels', path: '/compare' },
        { label: 'Featured Pune Stays', path: '/search?q=Pune' },
        { label: 'Girls Hostels', path: '/search?type=girls' },
      ],
    },
    {
      title: 'Students & Owners',
      links: [
        { label: 'Create Account', path: '/signup' },
        { label: 'Sign In', path: '/login' },
        { label: 'Student Dashboard', path: '/dashboard' },
        { label: 'Saved Hostels', path: '/favorites' },
      ],
    },
    {
      title: 'Guide',
      links: [
        { label: 'How It Works', path: '/#how-it-works' },
        { label: 'Why HostelHub', path: '/#why-hostelhub' },
        { label: 'Frequently Asked Questions', path: '/#faq' },
        { label: 'My Bookings', path: '/bookings' },
      ],
    },
  ];

  return (
    <footer className="bg-surface-900 text-surface-300 border-t border-surface-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white">
                <HiOutlineOfficeBuilding className="w-5 h-5" />
              </div>
              <span className="font-display text-lg font-extrabold text-white">HostelHub</span>
            </Link>
            <p className="text-sm text-surface-400 leading-relaxed max-w-sm">
              A student accommodation discovery and booking marketplace built for transparent pricing,
              amenity comparison, and verified campus stays.
            </p>
            <div className="space-y-2 text-sm text-surface-400 pt-1">
              <div className="flex items-center gap-2">
                <HiOutlineMail className="w-4 h-4 text-surface-500" />
                <span>support@hostelhub.in</span>
              </div>
              <div className="flex items-center gap-2">
                <HiOutlinePhone className="w-4 h-4 text-surface-500" />
                <span>+91 20 4000 1200</span>
              </div>
              <div className="flex items-center gap-2">
                <HiOutlineLocationMarker className="w-4 h-4 text-surface-500" />
                <span>Pune, Maharashtra, India</span>
              </div>
            </div>
          </div>

          {/* Functional Navigation Columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">
                {col.title}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.path.startsWith('/#') ? (
                      <a
                        href={item.path}
                        className="text-sm text-surface-400 hover:text-white transition-colors"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        to={item.path}
                        className="text-sm text-surface-400 hover:text-white transition-colors"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-surface-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-surface-500">
          <p>© {currentYear} HostelHub. Built as a full-stack student accommodation platform.</p>
          <p>All listing availability and pricing reflect live platform records.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
