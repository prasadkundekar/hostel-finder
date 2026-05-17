import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineUser, HiOutlineMail, HiOutlinePhone, HiOutlineLockClosed, HiOutlineExclamation } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/hostelService';
import api from '../services/api';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [changingPass, setChangingPass] = useState(false);
  const [showDanger, setShowDanger] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userService.updateProfile(form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passForm.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (passForm.newPassword !== passForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setChangingPass(true);
    try {
      await api.put('/auth/change-password', { currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success('Password changed!');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password'); }
    finally { setChangingPass(false); }
  };

  const memberSince = user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A';

  return (
    <div className="min-h-screen pt-20 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-surface-900 dark:text-white mb-2">Profile Settings</h1>
          <p className="text-surface-500 mb-8">Manage your account information</p>

          {/* Avatar */}
          <div className="flex items-center gap-6 mb-8 p-6 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-surface-900 dark:text-white">{user?.name}</h2>
              <p className="text-surface-500 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-block px-3 py-0.5 rounded-full text-xs font-semibold capitalize bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400">{user?.role}</span>
                <span className="text-xs text-surface-400">Member since {memberSince}</span>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <form onSubmit={handleSubmit} className="space-y-5 p-6 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 mb-6">
            <h3 className="font-display font-semibold text-lg text-surface-900 dark:text-white">Personal Information</h3>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Full Name</label>
              <div className="relative">
                <HiOutlineUser className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-surface-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Email</label>
              <div className="relative">
                <HiOutlineMail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                <input type="email" disabled value={user?.email}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-900 text-surface-500 cursor-not-allowed" />
              </div>
              <p className="text-xs text-surface-400 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300">Phone</label>
              <div className="relative">
                <HiOutlinePhone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-surface-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-gradient !py-3 !px-8 !rounded-xl">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          {/* Change Password */}
          <form onSubmit={handlePasswordChange} className="space-y-5 p-6 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 mb-6">
            <h3 className="font-display font-semibold text-lg text-surface-900 dark:text-white">Change Password</h3>
            {['currentPassword', 'newPassword', 'confirmPassword'].map(field => (
              <div key={field}>
                <label className="block text-sm font-medium mb-1.5 text-surface-700 dark:text-surface-300 capitalize">
                  {field.replace(/([A-Z])/g, ' $1').trim()}
                </label>
                <div className="relative">
                  <HiOutlineLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                  <input type="password" value={passForm[field]} onChange={e => setPassForm({ ...passForm, [field]: e.target.value })}
                    placeholder="••••••••" required
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-surface-900 dark:text-white outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
              </div>
            ))}
            <button type="submit" disabled={changingPass} className="btn-gradient !py-3 !px-8 !rounded-xl">
              {changingPass ? 'Changing...' : 'Change Password'}
            </button>
          </form>

          {/* Danger Zone */}
          <div className="p-6 rounded-2xl border-2 border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10">
            <div className="flex items-center gap-2 mb-3">
              <HiOutlineExclamation className="w-5 h-5 text-red-500" />
              <h3 className="font-display font-semibold text-lg text-red-700 dark:text-red-400">Danger Zone</h3>
            </div>
            <p className="text-sm text-surface-500 mb-4">Once you delete your account, there is no going back.</p>
            {!showDanger ? (
              <button onClick={() => setShowDanger(true)} className="px-4 py-2 rounded-xl text-sm font-medium text-red-600 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 transition-colors">
                Delete Account
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button onClick={() => { logout(); toast.success('Account deleted (demo)'); }} className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors">
                  Confirm Delete
                </button>
                <button onClick={() => setShowDanger(false)} className="px-4 py-2 rounded-xl text-sm font-medium text-surface-600 hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors">
                  Cancel
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
