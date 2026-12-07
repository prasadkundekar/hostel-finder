import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  HiOutlineViewGrid,
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineCalendar,
  HiOutlineChevronLeft,
  HiOutlineBadgeCheck,
  HiOutlineSearch,
  HiStar,
} from 'react-icons/hi';
import { hostelService, bookingService, userService } from '../services';
import { Card, Badge, Button, ConfirmModal, EmptyState } from '../components/common';
import toast from 'react-hot-toast';

const adminLinks = [
  { path: '/admin', tab: 'overview', label: 'Overview', icon: HiOutlineViewGrid },
  { path: '/admin/hostels', tab: 'hostels', label: 'Hostels', icon: HiOutlineHome },
  { path: '/admin/owners', tab: 'owners', label: 'Owner Applications', icon: HiOutlineBadgeCheck },
  { path: '/admin/users', tab: 'users', label: 'Users', icon: HiOutlineUsers },
  { path: '/admin/bookings', tab: 'bookings', label: 'Bookings', icon: HiOutlineCalendar },
];

const getInitialTab = (pathname) => {
  if (pathname.includes('hostels')) return 'hostels';
  if (pathname.includes('owners')) return 'owners';
  if (pathname.includes('users')) return 'users';
  if (pathname.includes('bookings')) return 'bookings';
  return 'overview';
};

const hostelBadgeVariants = { active: 'success', pending: 'warning', inactive: 'danger' };
const bookingBadgeVariants = {
  pending: 'warning',
  confirmed: 'success',
  cancelled: 'danger',
  completed: 'info',
};

const AdminDashboard = () => {
  const location = useLocation();
  const [stats, setStats] = useState({});
  const [hostels, setHostels] = useState([]);
  const [users, setUsers] = useState([]);
  const [ownerApps, setOwnerApps] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(() => getInitialTab(location.pathname));
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      hostelService.adminGetAll({ limit: 100 }),
      userService.getAll({ limit: 100 }),
      bookingService.getAll({ limit: 100 }),
      bookingService.getStats(),
      userService.getOwnerApplications({ status: 'pending' }),
    ])
      .then(([hRes, uRes, bRes, sRes, oRes]) => {
        if (!active) return;
        setHostels(hRes.data.hostels || []);
        setUsers(uRes.data.users || []);
        setBookings(bRes.data.bookings || []);
        setStats(sRes.data.stats || {});
        setOwnerApps(oRes.data.applications || []);
      })
      .catch((err) => {
        console.error(err);
        toast.error('Failed to load admin data');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleHostelStatus = async (id, status, extra = {}) => {
    try {
      const { data } = await hostelService.updateStatus(id, status, extra);
      setHostels((prev) => prev.map((h) => (h._id === id ? data.hostel : h)));
      toast.success(`Hostel status updated to ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update hostel');
    }
  };

  const handleOwnerReview = async (id, status) => {
    try {
      await userService.reviewOwnerApplication(id, status);
      setOwnerApps((prev) => prev.filter((a) => a._id !== id));
      setUsers((prev) =>
        prev.map((u) =>
          u._id === id
            ? { ...u, role: status === 'approved' ? 'owner' : 'student', ownerStatus: status }
            : u
        )
      );
      toast.success(`Owner application ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to review application');
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await userService.remove(deleteTarget._id);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      toast.success('User deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const q = searchTerm.trim().toLowerCase();
  const filteredHostels = hostels.filter(
    (h) => !q || h.name?.toLowerCase().includes(q) || h.address?.city?.toLowerCase().includes(q)
  );
  const filteredUsers = users.filter(
    (u) => !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
  );

  if (loading) {
    return (
      <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="h-9 w-56 skeleton rounded-xl" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 skeleton rounded-2xl" />
            ))}
          </div>
          <div className="h-72 skeleton rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              aria-label="Back to dashboard"
              className="p-2 rounded-xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 hover:bg-surface-50"
            >
              <HiOutlineChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
                Administration Console
              </h1>
              <p className="text-sm text-surface-500">
                Moderate properties, verify owner applications, and monitor bookings.
              </p>
            </div>
          </div>

          {(activeTab === 'hostels' || activeTab === 'users') && (
            <div className="relative w-full sm:w-64">
              <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Filter ${activeTab}...`}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm focus:border-primary-600 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {adminLinks.map(({ path, tab, label, icon: Icon }) => (
            <button
              key={path}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setSearchTerm('');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap border transition-colors ${
                activeTab === tab
                  ? 'bg-primary-600 border-primary-600 text-white'
                  : 'bg-white dark:bg-surface-900 border-surface-200 dark:border-surface-800 text-surface-700 dark:text-surface-200 hover:bg-surface-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
              {tab === 'owners' && ownerApps.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-xs leading-none">
                  {ownerApps.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Hostels', value: hostels.length },
                { label: 'Total Users', value: users.length },
                { label: 'Total Bookings', value: stats.totalBookings || 0 },
                { label: 'Platform Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}` },
              ].map((s) => (
                <Card key={s.label} padding="p-5">
                  <p className="text-xs font-medium text-surface-500 mb-1">{s.label}</p>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
                    {s.value}
                  </p>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <h2 className="font-display font-bold text-base text-surface-900 dark:text-white mb-4">
                  Recent Bookings
                </h2>
                <div className="space-y-3">
                  {bookings.slice(0, 5).map((b) => (
                    <div
                      key={b._id}
                      className="flex items-center justify-between py-2.5 border-b border-surface-100 dark:border-surface-800 last:border-0"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-surface-900 dark:text-white truncate">
                          {b.user?.name}
                        </p>
                        <p className="text-xs text-surface-500 truncate">{b.hostel?.name}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <Badge variant={bookingBadgeVariants[b.status] || 'secondary'} size="sm" className="capitalize">
                          {b.status}
                        </Badge>
                        <p className="text-xs font-semibold text-surface-600 dark:text-surface-300 mt-1">
                          ₹{b.totalPrice?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {bookings.length === 0 && (
                    <p className="text-sm text-surface-500 text-center py-6">No bookings recorded</p>
                  )}
                </div>
              </Card>

              <Card>
                <h2 className="font-display font-bold text-base text-surface-900 dark:text-white mb-4">
                  Pending Hostel Approvals
                </h2>
                <div className="space-y-3">
                  {hostels
                    .filter((h) => h.status === 'pending')
                    .slice(0, 5)
                    .map((h) => (
                      <div
                        key={h._id}
                        className="flex items-center justify-between gap-3 py-2.5 border-b border-surface-100 dark:border-surface-800 last:border-0"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-surface-900 dark:text-white truncate">
                            {h.name}
                          </p>
                          <p className="text-xs text-surface-500">{h.address?.city}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleHostelStatus(h._id, 'active', { isVerified: true })}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleHostelStatus(h._id, 'inactive')}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  {hostels.filter((h) => h.status === 'pending').length === 0 && (
                    <p className="text-sm text-surface-500 text-center py-6">No pending hostels</p>
                  )}
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Hostels Table */}
        {activeTab === 'hostels' && (
          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-50 dark:bg-surface-800/60 border-b border-surface-200 dark:border-surface-800">
                  <tr>
                    <th className="text-left p-4 font-semibold text-surface-700 dark:text-surface-200">Hostel</th>
                    <th className="text-left p-4 font-semibold text-surface-700 dark:text-surface-200">City</th>
                    <th className="text-left p-4 font-semibold text-surface-700 dark:text-surface-200">Type</th>
                    <th className="text-left p-4 font-semibold text-surface-700 dark:text-surface-200">Rating</th>
                    <th className="text-left p-4 font-semibold text-surface-700 dark:text-surface-200">Status</th>
                    <th className="text-left p-4 font-semibold text-surface-700 dark:text-surface-200">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                  {filteredHostels.map((h) => (
                    <tr key={h._id} className="hover:bg-surface-50/70 dark:hover:bg-surface-800/40">
                      <td className="p-4 font-semibold text-surface-900 dark:text-white">{h.name}</td>
                      <td className="p-4 text-surface-500">{h.address?.city}</td>
                      <td className="p-4 capitalize">{h.type === 'coed' ? 'Co-ed' : h.type}</td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1 font-medium">
                          <HiStar className="w-4 h-4 text-amber-500" />
                          {h.rating?.toFixed(1) || '0.0'}
                        </span>
                      </td>
                      <td className="p-4">
                        <Badge variant={hostelBadgeVariants[h.status] || 'secondary'} size="sm" className="capitalize">
                          {h.status}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          {h.status !== 'active' && (
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => handleHostelStatus(h._id, 'active', { isVerified: true })}
                            >
                              Activate
                            </Button>
                          )}
                          {h.status !== 'inactive' && (
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleHostelStatus(h._id, 'inactive')}
                            >
                              Deactivate
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Owner Applications */}
        {activeTab === 'owners' && (
          <Card padding="p-0" className="overflow-hidden">
            {ownerApps.length === 0 ? (
              <EmptyState
                icon={HiOutlineBadgeCheck}
                title="No pending owner applications"
                description="New property owner verification requests will appear here for approval."
                className="border-0"
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-surface-50 dark:bg-surface-800/60 border-b border-surface-200 dark:border-surface-800">
                    <tr>
                      <th className="text-left p-4 font-semibold">Applicant</th>
                      <th className="text-left p-4 font-semibold">Business Name</th>
                      <th className="text-left p-4 font-semibold">Notes</th>
                      <th className="text-left p-4 font-semibold">Applied</th>
                      <th className="text-left p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                    {ownerApps.map((app) => (
                      <tr key={app._id}>
                        <td className="p-4">
                          <p className="font-semibold text-surface-900 dark:text-white">{app.name}</p>
                          <p className="text-xs text-surface-500">{app.email}</p>
                        </td>
                        <td className="p-4 font-medium">{app.ownerApplication?.businessName || '—'}</td>
                        <td className="p-4 text-surface-500 max-w-xs truncate">
                          {app.ownerApplication?.notes || '—'}
                        </td>
                        <td className="p-4 text-surface-500">
                          {app.ownerApplication?.appliedAt
                            ? new Date(app.ownerApplication.appliedAt).toLocaleDateString()
                            : '—'}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => handleOwnerReview(app._id, 'approved')}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleOwnerReview(app._id, 'rejected')}
                            >
                              Reject
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* Users Table */}
        {activeTab === 'users' && (
          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-50 dark:bg-surface-800/60 border-b border-surface-200 dark:border-surface-800">
                  <tr>
                    <th className="text-left p-4 font-semibold">Name</th>
                    <th className="text-left p-4 font-semibold">Email</th>
                    <th className="text-left p-4 font-semibold">Role</th>
                    <th className="text-left p-4 font-semibold">Joined</th>
                    <th className="text-left p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                  {filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-surface-50/70 dark:hover:bg-surface-800/40">
                      <td className="p-4 font-semibold text-surface-900 dark:text-white">{u.name}</td>
                      <td className="p-4 text-surface-500">{u.email}</td>
                      <td className="p-4">
                        <Badge variant="primary" size="sm" className="capitalize">
                          {u.role}
                        </Badge>
                      </td>
                      <td className="p-4 text-surface-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        {u.role !== 'admin' && (
                          <Button size="sm" variant="danger" onClick={() => setDeleteTarget(u)}>
                            Delete
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Bookings Table */}
        {activeTab === 'bookings' && (
          <Card padding="p-0" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-50 dark:bg-surface-800/60 border-b border-surface-200 dark:border-surface-800">
                  <tr>
                    <th className="text-left p-4 font-semibold">Student</th>
                    <th className="text-left p-4 font-semibold">Hostel</th>
                    <th className="text-left p-4 font-semibold">Room</th>
                    <th className="text-left p-4 font-semibold">Amount</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                    <th className="text-left p-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100 dark:divide-surface-800">
                  {bookings.map((b) => (
                    <tr key={b._id} className="hover:bg-surface-50/70 dark:hover:bg-surface-800/40">
                      <td className="p-4 font-semibold text-surface-900 dark:text-white">{b.user?.name}</td>
                      <td className="p-4 text-surface-500">{b.hostel?.name}</td>
                      <td className="p-4 capitalize">{b.roomType}</td>
                      <td className="p-4 font-semibold text-primary-600 dark:text-primary-400">
                        ₹{b.totalPrice?.toLocaleString()}
                      </td>
                      <td className="p-4">
                        <Badge variant={bookingBadgeVariants[b.status] || 'secondary'} size="sm" className="capitalize">
                          {b.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-surface-500">
                        {new Date(b.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        <ConfirmModal
          isOpen={Boolean(deleteTarget)}
          onClose={() => !deleting && setDeleteTarget(null)}
          onConfirm={confirmDeleteUser}
          loading={deleting}
          title="Delete user?"
          description={`Are you sure you want to delete ${deleteTarget?.name || 'this user'} (${deleteTarget?.email || ''})?`}
          confirmLabel="Delete User"
        />
      </div>
    </div>
  );
};

export default AdminDashboard;
