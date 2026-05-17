import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineSearch, HiOutlineLocationMarker, HiOutlineStar, HiOutlineShieldCheck, HiOutlineLightningBolt, HiOutlineChevronDown, HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi';
import { hostelService } from '../services/hostelService';
import HostelCard from '../components/hostel/HostelCard';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6, ease: 'easeOut' } }),
};

const stats = [
  { value: 500, suffix: '+', label: 'Verified Hostels' },
  { value: 10, suffix: 'K+', label: 'Happy Students' },
  { value: 50, suffix: '+', label: 'Cities Covered' },
  { value: 4.8, suffix: '', label: 'Average Rating', decimal: true },
];

const howItWorks = [
  { step: '01', title: 'Search Location', desc: 'Enter your college or city to find nearby hostels with all the amenities you need.', icon: '🔍' },
  { step: '02', title: 'Compare & Filter', desc: 'Compare prices, amenities, ratings, and reviews to find your perfect match.', icon: '⚖️' },
  { step: '03', title: 'Book Instantly', desc: 'Book your hostel in seconds with our seamless booking process. Move in hassle-free!', icon: '🎉' },
];

const whyChoose = [
  { icon: <HiOutlineShieldCheck className="w-7 h-7" />, title: 'Verified & Safe', desc: 'Every hostel is physically verified by our team for safety and quality standards.' },
  { icon: <HiOutlineLightningBolt className="w-7 h-7" />, title: 'Instant Booking', desc: 'Book your hostel in under 60 seconds with our streamlined booking flow.' },
  { icon: <HiOutlineStar className="w-7 h-7" />, title: 'Real Reviews', desc: 'Only verified residents can leave reviews — ensuring genuine, trustworthy feedback.' },
];

const testimonials = [
  { name: 'Rahul Sharma', college: 'MIT Pune', text: 'Found my perfect hostel in just 5 minutes! The filters made it so easy to narrow down exactly what I needed.', rating: 5, avatar: 'RS' },
  { name: 'Priya Patel', college: 'Symbiosis', text: 'As a girl student, safety was my priority. HostelHub helped me find a verified, secure hostel near campus.', rating: 5, avatar: 'PP' },
  { name: 'Amit Kumar', college: 'COEP', text: 'The comparison feature is brilliant. I could compare 3 hostels side by side before making my decision.', rating: 4, avatar: 'AK' },
  { name: 'Sneha Gupta', college: 'SPPU', text: 'The booking process was so smooth. I got confirmation within minutes and the hostel was exactly as shown.', rating: 5, avatar: 'SG' },
  { name: 'Vikram Singh', college: 'VIT Pune', text: 'Great platform! Found affordable accommodation near my college with all the amenities I needed.', rating: 4, avatar: 'VS' },
];

const cities = [
  { name: 'Pune', img: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e13?w=400', count: '120+' },
  { name: 'Mumbai', img: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400', count: '200+' },
  { name: 'Bangalore', img: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400', count: '150+' },
  { name: 'Delhi', img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400', count: '180+' },
  { name: 'Hyderabad', img: 'https://images.unsplash.com/photo-1572638733183-9ea3c11a4f3c?w=400', count: '90+' },
];

const faqs = [
  { q: 'How do I book a hostel?', a: 'Simply search for hostels in your area, compare options using our filters, and click "Book Now" on your preferred hostel. Fill in your details and confirm your booking.' },
  { q: 'Are the hostels verified?', a: 'Yes! All hostels on our platform go through a verification process. Look for the "Verified" badge on hostel listings for extra assurance.' },
  { q: 'Can I cancel my booking?', a: 'Yes, you can cancel your booking from your dashboard. Cancellation policies vary by hostel, so check the specific terms before booking.' },
  { q: 'Is there a security deposit?', a: 'Security deposit policies are set by individual hostels. The deposit amount and refund terms will be clearly mentioned on the hostel details page.' },
  { q: 'How do reviews work?', a: 'Only verified residents can leave reviews. This ensures all feedback is genuine and helps future students make informed decisions.' },
];

/* Animated counter hook */
const useCounter = (end, duration = 2000, decimal = false) => {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const step = end / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(decimal ? Math.round(start * 10) / 10 : Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [started, end, duration, decimal]);

  return { count, ref };
};

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(null);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const navigate = useNavigate();

  useEffect(() => { loadFeatured(); }, []);

  // Auto-slide testimonials
  useEffect(() => {
    const timer = setInterval(() => setTestimonialIdx(i => (i + 1) % testimonials.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const loadFeatured = async () => {
    try {
      const { data } = await hostelService.getFeatured();
      setFeatured(data.hostels);
    } catch (err) { console.error('Failed to load featured hostels:', err); }
    finally { setLoading(false); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="min-h-screen">
      {/* HERO */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-90" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1920')] bg-cover bg-center mix-blend-overlay opacity-20" />
        {/* Floating particles */}
        {[...Array(6)].map((_, i) => (
          <div key={i} className="particle" style={{
            width: `${6 + i * 3}px`, height: `${6 + i * 3}px`,
            left: `${10 + i * 15}%`, bottom: '-20px',
            background: `rgba(255,255,255,${0.1 + i * 0.05})`,
            animationDuration: `${8 + i * 3}s`, animationDelay: `${i * 1.5}s`,
          }} />
        ))}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 w-full">
          <motion.div initial="hidden" animate="visible" className="text-center max-w-4xl mx-auto">
            <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm mb-8">
              <HiOutlineLightningBolt className="w-4 h-4" /> Trusted by 10,000+ students across India
            </motion.div>

            <motion.h1 variants={fadeUp} custom={1} className="font-display text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
              Find Your Perfect<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-200 to-yellow-300">
                Student Home
              </span>
            </motion.h1>

            <motion.p variants={fadeUp} custom={2} className="text-lg sm:text-xl text-white/80 mb-10 max-w-2xl mx-auto">
              Discover verified hostels near your campus. Compare prices, amenities, and reviews — all in one place.
            </motion.p>

            {/* Search Bar */}
            <motion.form variants={fadeUp} custom={3} onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="flex items-center bg-white/95 dark:bg-surface-800/95 backdrop-blur-xl rounded-2xl p-2 shadow-2xl shadow-black/20">
                <div className="flex items-center gap-2 flex-1 px-4">
                  <HiOutlineLocationMarker className="w-5 h-5 text-primary-500 shrink-0" />
                  <input type="text" placeholder="Search by city, college, or hostel name..." value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-3 bg-transparent outline-none text-surface-900 dark:text-white placeholder-surface-400" />
                </div>
                <button type="submit" className="btn-gradient flex items-center gap-2 !rounded-xl !py-3 !px-6 shrink-0">
                  <HiOutlineSearch className="w-5 h-5" /><span className="hidden sm:inline">Search</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" className="fill-surface-50 dark:fill-surface-950" />
          </svg>
        </div>
      </section>

      {/* STATS with animated counters */}
      <section className="py-16 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => {
              const { count, ref } = useCounter(stat.value, 2000, stat.decimal);
              return (
                <div key={stat.label} ref={ref} className="text-center">
                  <div className="text-4xl font-display font-black gradient-text mb-1">
                    {stat.decimal ? count.toFixed(1) : count}{stat.suffix}
                  </div>
                  <div className="text-sm text-surface-500">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* POPULAR CITIES */}
      <section className="py-16 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
            <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">Popular Destinations</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-surface-900 dark:text-white">Explore by City</h2>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {cities.map((city, i) => (
              <motion.div key={city.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Link to={`/search?q=${city.name}`} className="group block relative rounded-2xl overflow-hidden aspect-[3/4]">
                  <img src={city.img} alt={city.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <h3 className="font-display font-bold text-lg">{city.name}</h3>
                    <p className="text-white/70 text-sm">{city.count} hostels</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED HOSTELS */}
      <section className="py-20 bg-white dark:bg-surface-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">Handpicked for you</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-surface-900 dark:text-white">Featured Hostels</h2>
            <p className="text-surface-500 mt-3 max-w-xl mx-auto">Top-rated and verified hostels chosen by our team for the best student living experience.</p>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-surface-800 rounded-2xl overflow-hidden">
                  <div className="aspect-[4/3] skeleton" />
                  <div className="p-4 space-y-3"><div className="h-5 skeleton rounded-lg w-3/4" /><div className="h-4 skeleton rounded-lg w-1/2" /></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featured.map((hostel) => <HostelCard key={hostel._id} hostel={hostel} />)}
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/search" className="btn-outline inline-flex items-center gap-2">View All Hostels →</Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-20 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">Why HostelHub?</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-surface-900 dark:text-white">Built for Students</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {whyChoose.map((item, i) => (
              <motion.div key={item.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className="p-8 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 card-hover text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white mb-5">{item.icon}</div>
                <h3 className="font-display text-xl font-bold mb-3 text-surface-900 dark:text-white">{item.title}</h3>
                <p className="text-surface-500 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 bg-white dark:bg-surface-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">Simple & Fast</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-surface-900 dark:text-white">How It Works</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map((item, i) => (
              <motion.div key={item.step} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className="relative text-center p-8 rounded-2xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 card-hover">
                <div className="text-5xl mb-4">{item.icon}</div>
                <div className="text-xs font-bold text-primary-500 mb-2">STEP {item.step}</div>
                <h3 className="font-display text-xl font-bold mb-3 text-surface-900 dark:text-white">{item.title}</h3>
                <p className="text-surface-500 text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS CAROUSEL */}
      <section className="py-20 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">Testimonials</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-surface-900 dark:text-white">What Students Say</h2>
          </motion.div>

          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div key={testimonialIdx} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35 }}
                className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 shadow-lg text-center">
                <div className="flex justify-center gap-1 mb-5">
                  {[...Array(5)].map((_, j) => (
                    <HiOutlineStar key={j} className={`w-5 h-5 ${j < testimonials[testimonialIdx].rating ? 'text-accent-500 fill-accent-500' : 'text-surface-300'}`} />
                  ))}
                </div>
                <p className="text-surface-600 dark:text-surface-300 text-lg leading-relaxed mb-6 italic">"{testimonials[testimonialIdx].text}"</p>
                <div className="flex items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-semibold">{testimonials[testimonialIdx].avatar}</div>
                  <div className="text-left">
                    <div className="font-semibold text-surface-900 dark:text-white">{testimonials[testimonialIdx].name}</div>
                    <div className="text-sm text-surface-500">{testimonials[testimonialIdx].college}</div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <button onClick={() => setTestimonialIdx(i => (i - 1 + testimonials.length) % testimonials.length)}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 p-2 rounded-full bg-white dark:bg-surface-700 shadow-lg hover:scale-110 transition-transform hidden sm:block">
              <HiOutlineChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={() => setTestimonialIdx(i => (i + 1) % testimonials.length)}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 p-2 rounded-full bg-white dark:bg-surface-700 shadow-lg hover:scale-110 transition-transform hidden sm:block">
              <HiOutlineChevronRight className="w-5 h-5" />
            </button>

            <div className="flex justify-center gap-2 mt-6">
              {testimonials.map((_, i) => (
                <button key={i} onClick={() => setTestimonialIdx(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${i === testimonialIdx ? 'w-8 bg-primary-500' : 'w-2 bg-surface-300 dark:bg-surface-600'}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-white dark:bg-surface-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <span className="text-primary-500 font-semibold text-sm uppercase tracking-wider">FAQ</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2 text-surface-900 dark:text-white">Frequently Asked Questions</h2>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="border border-surface-200 dark:border-surface-700 rounded-xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
                  <span className="font-semibold text-surface-900 dark:text-white pr-4">{faq.q}</span>
                  <HiOutlineChevronDown className={`w-5 h-5 shrink-0 text-surface-400 transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                      <div className="px-5 pb-5 text-sm text-surface-500 leading-relaxed">{faq.a}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden gradient-bg p-12 sm:p-16 text-center">
            <div className="relative z-10">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Find Your Hostel?</h2>
              <p className="text-white/80 mb-8 max-w-xl mx-auto">Join thousands of students who found their perfect accommodation through HostelHub.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/search" className="px-8 py-3.5 rounded-xl bg-white text-primary-600 font-semibold hover:bg-white/90 transition-colors shadow-lg">Explore Hostels</Link>
                <Link to="/signup" className="px-8 py-3.5 rounded-xl border-2 border-white/30 text-white font-semibold hover:bg-white/10 transition-colors">Create Account</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
