import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineMail, HiOutlinePhone, HiOutlineLocationMarker } from 'react-icons/hi';
import { FaGithub, FaTwitter, FaLinkedin, FaInstagram } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState('');

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!email) return;
    toast.success('Subscribed successfully!');
    setEmail('');
  };

  const links = {
    product: [
      { label: 'Search Hostels', path: '/search' },
      { label: 'Compare', path: '/compare' },
      { label: 'How it Works', path: '/#how-it-works' },
    ],
    company: [
      { label: 'About Us', path: '/about' },
      { label: 'Blog', path: '/blog' },
      { label: 'Contact', path: '/contact' },
    ],
    support: [
      { label: 'Help Center', path: '/help' },
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Privacy Policy', path: '/privacy' },
    ],
  };

  return (
    <footer className="bg-surface-900 dark:bg-surface-950 text-surface-200 gradient-border-top">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center text-white font-bold text-lg">H</div>
              <span className="font-display text-xl font-bold text-white">HostelHub</span>
            </div>
            <p className="text-surface-400 text-sm leading-relaxed mb-6 max-w-sm">
              Find your perfect hostel near campus. Compare amenities, read reviews, and book your ideal student accommodation in minutes.
            </p>

            {/* Newsletter */}
            <form onSubmit={handleNewsletter} className="flex gap-2 mb-6">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email"
                className="flex-1 px-4 py-2.5 rounded-xl bg-surface-800 border border-surface-700 text-white text-sm placeholder-surface-500 outline-none focus:border-primary-500 transition-colors" />
              <button type="submit" className="btn-gradient !py-2.5 !px-5 !rounded-xl text-sm">Subscribe</button>
            </form>

            <div className="space-y-2 text-sm text-surface-400">
              <div className="flex items-center gap-2"><HiOutlineMail className="w-4 h-4" /> hello@hostelhub.com</div>
              <div className="flex items-center gap-2"><HiOutlinePhone className="w-4 h-4" /> +91 98765 43210</div>
              <div className="flex items-center gap-2"><HiOutlineLocationMarker className="w-4 h-4" /> Pune, Maharashtra, India</div>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="font-display font-semibold text-white mb-4 capitalize">{title}</h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link to={item.path} className="text-sm text-surface-400 hover:text-white transition-colors">{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="py-6 border-t border-surface-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-surface-500">© {currentYear} HostelHub. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {[FaGithub, FaTwitter, FaLinkedin, FaInstagram].map((Icon, i) => (
              <a key={i} href="#" className="text-surface-500 hover:text-white hover:scale-110 transition-all duration-200">
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
