import { useState } from 'react';
import {
  HiOutlineUser,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLockClosed,
  HiOutlineExclamation,
  HiOutlineOfficeBuilding,
} from 'react-icons/hi';
import { useAuth } from '../hooks/useAuth';
import { authService, userService } from '../services';
import { Card, Input, Button, Badge, Alert, ConfirmModal } from '../components/common';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser, logout, logoutAll } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);
  const [resendingVerify, setResendingVerify] = useState(false);
  const [loggingOutAll, setLoggingOutAll] = useState(false);

  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPass, setChangingPass] = useState(false);

  const [ownerForm, setOwnerForm] = useState({
    businessName: '',
    phone: user?.phone || '',
    notes: '',
  });
  const [applyingOwner, setApplyingOwner] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userService.updateProfile(form);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(passForm.newPassword)) {
      toast.error('Password must be at least 8 characters with a letter and a number');
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setChangingPass(true);
    try {
      await authService.changePassword(passForm.currentPassword, passForm.newPassword);
      toast.success('Password changed. Please sign in again.');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      logout();
    } catch (err) {
      toast.error(
        err.response?.data?.errors?.[0]?.message ||
          err.response?.data?.message ||
          'Failed to change password'
      );
    } finally {
      setChangingPass(false);
    }
  };

  const handleOwnerApplication = async (e) => {
    e.preventDefault();
    setApplyingOwner(true);
    try {
      const { data } = await userService.applyForOwner(ownerForm);
      updateUser(data.user);
      toast.success(data.message || 'Owner application submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplyingOwner(false);
    }
  };

  const handleResendVerification = async () => {
    setResendingVerify(true);
    try {
      const { data } = await authService.resendVerification();
      toast.success(data.message || 'Verification link sent');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send verification link');
    } finally {
      setResendingVerify(false);
    }
  };

  const handleLogoutAll = async () => {
    setLoggingOutAll(true);
    try {
      await logoutAll();
      toast.success('Signed out from all devices');
    } catch {
      toast.error('Failed to sign out from all devices');
    } finally {
      setLoggingOutAll(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await userService.deleteAccount();
      setShowDeleteModal(false);
      logout();
      toast.success('Account deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeleting(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'N/A';

  return (
    <div className="min-h-screen pt-20 pb-16 bg-surface-50 dark:bg-surface-950">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white">
            Profile Settings
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mt-1">
            Manage your personal details, password, and owner application status.
          </p>
        </div>

        {/* Summary Card */}
        <Card className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-surface-900 dark:text-white truncate">
              {user?.name}
            </h2>
            <p className="text-sm text-surface-500 truncate">{user?.email}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <Badge variant="primary" size="sm" className="capitalize">
                {user?.role}
              </Badge>
              <Badge variant={user?.isEmailVerified ? 'success' : 'warning'} size="sm">
                {user?.isEmailVerified ? 'Email Verified' : 'Email Unverified'}
              </Badge>
              {user?.ownerStatus && user.ownerStatus !== 'none' && (
                <Badge
                  variant={
                    user.ownerStatus === 'approved'
                      ? 'success'
                      : user.ownerStatus === 'rejected'
                      ? 'danger'
                      : 'warning'
                  }
                  size="sm"
                  className="capitalize"
                >
                  Owner: {user.ownerStatus}
                </Badge>
              )}
              <span className="text-xs text-surface-400">Member since {memberSince}</span>
            </div>
          </div>
        </Card>

        {/* Personal Info */}
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="font-display font-bold text-lg text-surface-900 dark:text-white">
              Personal Information
            </h3>
            <Input
              label="Full Name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              startIcon={<HiOutlineUser className="w-5 h-5" />}
            />
            <Input
              label="Email Address"
              type="email"
              disabled
              value={user?.email || ''}
              helperText="Email address cannot be modified."
              startIcon={<HiOutlineMail className="w-5 h-5" />}
            />
            <Input
              label="Phone Number"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              startIcon={<HiOutlinePhone className="w-5 h-5" />}
            />
            <Button type="submit" isLoading={saving}>
              Save Changes
            </Button>
          </form>
        </Card>

        {/* Owner Application */}
        {user?.role === 'student' && (
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <HiOutlineOfficeBuilding className="w-5 h-5 text-primary-600" />
              <h3 className="font-display font-bold text-lg text-surface-900 dark:text-white">
                Property Owner Application
              </h3>
            </div>

            {user.ownerStatus === 'pending' ? (
              <Alert variant="warning">
                Your application for <strong>{user.ownerApplication?.businessName}</strong> is pending administrator approval.
              </Alert>
            ) : (
              <form onSubmit={handleOwnerApplication} className="space-y-4">
                {user.ownerStatus === 'rejected' && (
                  <Alert variant="error">
                    Previous application was rejected
                    {user.ownerApplication?.rejectionReason
                      ? `: ${user.ownerApplication.rejectionReason}`
                      : '.'}{' '}
                    You may update your details and reapply.
                  </Alert>
                )}
                <Input
                  label="Property / Business Name"
                  type="text"
                  required
                  value={ownerForm.businessName}
                  onChange={(e) => setOwnerForm({ ...ownerForm, businessName: e.target.value })}
                  placeholder="e.g., Horizon Student Homes"
                />
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">
                    Property Notes (Optional)
                  </label>
                  <textarea
                    value={ownerForm.notes}
                    onChange={(e) => setOwnerForm({ ...ownerForm, notes: e.target.value })}
                    placeholder="Briefly describe the hostels you manage..."
                    rows={2}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-sm focus:border-primary-600 focus:outline-none resize-none"
                  />
                </div>
                <Button type="submit" variant="outline" isLoading={applyingOwner}>
                  Apply for Owner Account
                </Button>
              </form>
            )}
          </Card>
        )}

        {/* Password Change */}
        <Card>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <h3 className="font-display font-bold text-lg text-surface-900 dark:text-white">
              Change Password
            </h3>
            <Input
              label="Current Password"
              type="password"
              required
              value={passForm.currentPassword}
              onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
              placeholder="••••••••"
              startIcon={<HiOutlineLockClosed className="w-5 h-5" />}
            />
            <Input
              label="New Password"
              type="password"
              required
              value={passForm.newPassword}
              onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
              placeholder="Min. 8 chars with letter & number"
              startIcon={<HiOutlineLockClosed className="w-5 h-5" />}
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              value={passForm.confirmPassword}
              onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
              placeholder="••••••••"
              startIcon={<HiOutlineLockClosed className="w-5 h-5" />}
            />
            <Button type="submit" isLoading={changingPass}>
              Update Password
            </Button>
          </form>
        </Card>

        {/* Sessions & Email Security */}
        <Card className="space-y-4">
          <h3 className="font-display font-bold text-lg text-surface-900 dark:text-white">
            Sessions &amp; Account Security
          </h3>
          {!user?.isEmailVerified && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <p className="text-xs text-amber-900 dark:text-amber-200">
                Your email address is not verified yet.
              </p>
              <Button size="sm" variant="outline" isLoading={resendingVerify} onClick={handleResendVerification}>
                Resend Verification Email
              </Button>
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-surface-900 dark:text-white">Active Sessions</p>
              <p className="text-xs text-surface-500">
                Revoke all refresh tokens and sign out across every browser and device.
              </p>
            </div>
            <Button variant="outline" size="sm" isLoading={loggingOutAll} onClick={handleLogoutAll}>
              Log Out All Devices
            </Button>
          </div>
        </Card>

        {/* Danger Zone */}
        {user?.role !== 'admin' && (
          <Card className="border-red-200 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20">
            <div className="flex items-center gap-2 mb-2">
              <HiOutlineExclamation className="w-5 h-5 text-red-600" />
              <h3 className="font-display font-bold text-base text-red-700 dark:text-red-400">
                Delete Account
              </h3>
            </div>
            <p className="text-sm text-surface-600 dark:text-surface-400 mb-4">
              Permanently remove your account, saved favorites, and notifications. Active bookings must be cancelled first.
            </p>
            <Button variant="danger" size="sm" onClick={() => setShowDeleteModal(true)}>
              Delete Account
            </Button>
          </Card>
        )}

        <ConfirmModal
          isOpen={showDeleteModal}
          onClose={() => !deleting && setShowDeleteModal(false)}
          onConfirm={handleDeleteAccount}
          loading={deleting}
          title="Delete your account?"
          description="This action permanently deletes your HostelHub account and cannot be undone."
          confirmLabel="Delete Permanently"
        />
      </div>
    </div>
  );
};

export default Profile;
