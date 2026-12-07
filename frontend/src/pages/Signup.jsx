import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HiOutlineUser,
  HiOutlineMail,
  HiOutlineLockClosed,
  HiOutlinePhone,
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineOfficeBuilding,
  HiOutlineShieldCheck,
} from 'react-icons/hi';
import { useAuth } from '../hooks/useAuth';
import { Input, Button, Alert } from '../components/common';
import { AUTH_COVER_IMAGE, handleImageError } from '../utils/media';
import toast from 'react-hot-toast';

const Signup = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'student',
    businessName: '',
    notes: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password)) {
      const msg = 'Password must be at least 8 characters and include a letter and a number.';
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        role: form.role,
        ...(form.role === 'owner'
          ? {
              ownerApplication: {
                businessName: form.businessName || form.name,
                notes: form.notes,
              },
            }
          : {}),
      };
      const data = await signup(payload);
      toast.success(data.message || 'Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Signup failed';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-surface-50 dark:bg-surface-950">
      {/* Left Visual Panel */}
      <div className="hidden lg:flex relative bg-surface-900 text-white p-12 flex-col justify-between overflow-hidden">
        <img
          src={AUTH_COVER_IMAGE}
          alt="Student living room"
          onError={handleImageError}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface-950/90 via-surface-950/60 to-surface-950/80" />

        <Link to="/" className="relative z-10 inline-flex items-center gap-2.5 self-start">
          <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white">
            <HiOutlineOfficeBuilding className="w-5 h-5" />
          </div>
          <span className="font-display text-lg font-extrabold">HostelHub</span>
        </Link>

        <div className="relative z-10 max-w-md space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold">
            <HiOutlineShieldCheck className="w-4 h-4 text-emerald-400" />
            Student & Owner Onboarding
          </span>
          <h2 className="font-display text-3xl font-bold leading-tight">
            Discover verified campus housing or apply to list your hostel properties.
          </h2>
          <p className="text-sm text-surface-300 leading-relaxed">
            Student accounts activate immediately. Property owner applications remain pending until reviewed by an administrator.
          </p>
        </div>

        <p className="relative z-10 text-xs text-surface-400">
          Transparent accommodation discovery
        </p>
      </div>

      {/* Right Form */}
      <div className="flex items-center justify-center p-6 sm:p-12 bg-white dark:bg-surface-900">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white">
              <HiOutlineOfficeBuilding className="w-5 h-5" />
            </div>
            <span className="font-display text-lg font-extrabold text-surface-900 dark:text-white">
              Hostel<span className="text-primary-600">Hub</span>
            </span>
          </Link>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white mb-1.5">
            Create your account
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">
            Select your account type and fill in your details.
          </p>

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-surface-100 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 mb-5">
            {[
              { value: 'student', label: 'Student' },
              { value: 'owner', label: 'Property Owner' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setForm({ ...form, role: option.value })}
                className={`py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
                  form.role === option.value
                    ? 'bg-white dark:bg-surface-900 text-surface-900 dark:text-white shadow-xs'
                    : 'text-surface-600 dark:text-surface-400 hover:text-surface-900'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {errorMsg && (
            <Alert variant="error" className="mb-5">
              {errorMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Aarav Kulkarni"
              startIcon={<HiOutlineUser className="w-5 h-5" />}
            />

            <Input
              label="Email Address"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              startIcon={<HiOutlineMail className="w-5 h-5" />}
            />

            <Input
              label="Phone Number"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210 (optional)"
              startIcon={<HiOutlinePhone className="w-5 h-5" />}
            />

            {form.role === 'owner' && (
              <div className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800/70 border border-surface-200 dark:border-surface-700 space-y-3">
                <p className="text-xs font-medium text-surface-600 dark:text-surface-300">
                  Owner accounts require administrator verification before publishing properties.
                </p>
                <Input
                  label="Hostel / Business Name"
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="e.g., Horizon Student Residences"
                  startIcon={<HiOutlineOfficeBuilding className="w-5 h-5" />}
                />
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">
                    Property Details (Optional)
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="City, capacity, or verification notes..."
                    rows={2}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-surface-300 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-900 dark:text-white text-sm focus:border-primary-600 focus:ring-2 focus:ring-primary-500/20 focus:outline-none resize-none"
                  />
                </div>
              </div>
            )}

            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 8 chars with letter & number"
              helperText="Use 8+ characters including at least one letter and one number."
              startIcon={<HiOutlineLockClosed className="w-5 h-5" />}
              endIcon={
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="text-surface-400 hover:text-surface-600 dark:hover:text-surface-200"
                >
                  {showPass ? <HiOutlineEyeOff className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
                </button>
              }
            />

            <Button type="submit" isLoading={loading} size="lg" className="w-full">
              {form.role === 'owner' ? 'Submit Owner Application' : 'Create Student Account'}
            </Button>
          </form>

          <p className="text-center mt-6 text-sm text-surface-500">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
