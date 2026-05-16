import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineViewGrid, HiOutlineHome, HiOutlineUsers, HiOutlineCalendar, HiOutlineChevronLeft } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { hostelService, bookingService, userService } from '../services/hostelService';

const adminLinks = [
  { path: '/admin', label: 'Overview', icon: HiOutlineViewGrid },
  { path: '/admin/hostels', label: 'Hostels', icon: HiOutlineHome },
  { path: '/admin/users', label: 'Users', icon: HiOutlineUsers },
  { path: '/admin/bookings', label: 'Bookings', icon: HiOutlineCalendar },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [stats, setStats] = useState({});
  const [hostels, setHostels] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const path = location.pathname;
    if (path === '/admin') setActiveTab('overview');
    else if (path.includes('hostels')) setActiveTab('hostels');
    else if (path.includes('users')) setActiveTab('users');
    else if (path.includes('bookings')) setActiveTab('bookings');
  }, [location]);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [hRes, uRes, bRes, sRes] = await Promise.all([
        hostelService.adminGetAll({}),
        userService.getAll({}),
        bookingService.getAll({}),
        bookingService.getStats(),
      ]);
      setHostels(hRes.data.hostels);
      setUsers(uRes.data.users);
      setBookings(bRes.data.bookings);
      setStats(sRes.data.stats);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleHostelStatus = async (id, status) => {
    try {
      await hostelService.updateStatus(id, status);
      setHostels((prev) => prev.map((h) => h._id === id ? { ...h, status } : h));
    } catch (err) { console.error(err); }
  };

  const handleDeleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await userService.remove(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) { console.error(err); }
  };

  const statusBadge = { active: 'bg-green-100 text-green-700', pending: 'bg-yellow-100 text-yellow-700', inactive: 'bg-red-100 text-red-700' };
  const bookingBadge = { pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700', completed: 'bg-blue-100 text-blue-700' };

  if (loading) return <div className="min-h-screen pt-20 flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-4 mb-8">
            <Link to="/dashboard" className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800"><HiOutlineChevronLeft className="w-5 h-5" /></Link>
            <div>
              <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white">Admin Panel</h1>
              <p className="text-surface-500">Manage your hostel platform</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            {adminLinks.map(({ path, label, icon: Icon }) => (
              <button key={path} onClick={() => {
                  if (path === '/admin') setActiveTab('overview');
                  else setActiveTab(path.split('/').pop());
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === (path === '/admin' ? 'overview' : path.split('/').pop())
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                    : 'bg-white dark:bg-surface-800 text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700 border border-surface-200 dark:border-surface-700'
                }`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Total Hostels', value: hostels.length, color: 'from-primary-500 to-violet-500' },
                  { label: 'Total Users', value: users.length, color: 'from-pink-500 to-rose-500' },
                  { label: 'Total Bookings', value: stats.totalBookings || 0, color: 'from-secondary-500 to-cyan-500' },
                  { label: 'Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, color: 'from-green-500 to-emerald-500' },
                ].map((s) => (
                  <div key={s.label} className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                    <p className="text-sm text-surface-500 mb-1">{s.label}</p>
                    <p className="text-3xl font-bold gradient-text">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Recent activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                  <h3 className="font-display font-semibold mb-4">Recent Bookings</h3>
                  <div className="space-y-3">
                    {bookings.slice(0, 5).map((b) => (
                      <div key={b._id} className="flex items-center justify-between py-2 border-b border-surface-100 dark:border-surface-700 last:border-0">
                        <div>
                          <p className="text-sm font-medium">{b.user?.name}</p>
                          <p className="text-xs text-surface-500">{b.hostel?.name}</p>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${bookingBadge[b.status]}`}>{b.status}</span>
                          <p className="text-xs text-surface-500 mt-1">₹{b.totalPrice?.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
                  <h3 className="font-display font-semibold mb-4">Pending Hostels</h3>
                  <div className="space-y-3">
                    {hostels.filter((h) => h.status === 'pending').slice(0, 5).map((h) => (
                      <div key={h._id} className="flex items-center justify-between py-2 border-b border-surface-100 dark:border-surface-700 last:border-0">
                        <div>
                          <p className="text-sm font-medium">{h.name}</p>
                          <p className="text-xs text-surface-500">{h.address?.city}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleHostelStatus(h._id, 'active')} className="px-3 py-1 rounded-lg text-xs font-medium bg-green-100 text-green-700 hover:bg-green-200">Approve</button>
                          <button onClick={() => handleHostelStatus(h._id, 'inactive')} className="px-3 py-1 rounded-lg text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200">Reject</button>
                        </div>
                      </div>
                    ))}
                    {hostels.filter((h) => h.status === 'pending').length === 0 && <p className="text-sm text-surface-500 text-center py-4">No pending hostels</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Hostels Tab */}
          {activeTab === 'hostels' && (
            <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-surface-50 dark:bg-surface-900">
                    <tr>
                      <th className="text-left p-4 font-semibold">Hostel</th>
                      <th className="text-left p-4 font-semibold">City</th>
                      <th className="text-left p-4 font-semibold">Type</th>
                      <th className="text-left p-4 font-semibold">Rating</th>
                      <th className="text-left p-4 font-semibold">Status</th>
                      <th className="text-left p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hostels.map((h) => (
                      <tr key={h._id} className="border-t border-surface-100 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                        <td className="p-4 font-medium">{h.name}</td>
                        <td className="p-4 text-surface-500">{h.address?.city}</td>
                        <td className="p-4 capitalize">{h.type}</td>
                        <td className="p-4">⭐ {h.rating?.toFixed(1)}</td>
                        <td className="p-4"><span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusBadge[h.status]}`}>{h.status}</span></td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            {h.status !== 'active' && <button onClick={() => handleHostelStatus(h._id, 'active')} className="px-3 py-1 rounded-lg text-xs bg-green-100 text-green-700 hover:bg-green-200">Activate</button>}
                            {h.status !== 'inactive' && <button onClick={() => handleHostelStatus(h._id, 'inactive')} className="px-3 py-1 rounded-lg text-xs bg-red-100 text-red-700 hover:bg-red-200">Deactivate</button>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-surface-50 dark:bg-surface-900">
                    <tr>
                      <th className="text-left p-4 font-semibold">Name</th>
                      <th className="text-left p-4 font-semibold">Email</th>
                      <th className="text-left p-4 font-semibold">Role</th>
                      <th className="text-left p-4 font-semibold">Joined</th>
                      <th className="text-left p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} className="border-t border-surface-100 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                        <td className="p-4 font-medium">{u.name}</td>
                        <td className="p-4 text-surface-500">{u.email}</td>
                        <td className="p-4"><span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-primary-100 text-primary-700">{u.role}</span></td>
                        <td className="p-4 text-surface-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="p-4">
                          {u.role !== 'admin' && <button onClick={() => handleDeleteUser(u._id)} className="px-3 py-1 rounded-lg text-xs bg-red-100 text-red-700 hover:bg-red-200">Delete</button>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Bookings Tab */}
          {activeTab === 'bookings' && (
            <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-surface-50 dark:bg-surface-900">
                    <tr>
                      <th className="text-left p-4 font-semibold">Student</th>
                      <th className="text-left p-4 font-semibold">Hostel</th>
                      <th className="text-left p-4 font-semibold">Room</th>
                      <th className="text-left p-4 font-semibold">Amount</th>
                      <th className="text-left p-4 font-semibold">Status</th>
                      <th className="text-left p-4 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b._id} className="border-t border-surface-100 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                        <td className="p-4 font-medium">{b.user?.name}</td>
                        <td className="p-4 text-surface-500">{b.hostel?.name}</td>
                        <td className="p-4 capitalize">{b.roomType}</td>
                        <td className="p-4 font-semibold text-primary-600">₹{b.totalPrice?.toLocaleString()}</td>
                        <td className="p-4"><span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${bookingBadge[b.status]}`}>{b.status}</span></td>
                        <td className="p-4 text-surface-500">{new Date(b.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
