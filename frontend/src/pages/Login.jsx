import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HiOutlineMail,
  HiOutlineLockClosed,
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineOfficeBuilding,
  HiOutlineShieldCheck,
} from 'react-icons/hi';
import { useAuth } from '../hooks/useAuth';
import { Input, Button, Alert } from '../components/common';
import { AUTH_COVER_IMAGE, handleImageError } from '../utils/media';
import toast from 'react-hot-toast';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate(data.user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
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
          alt="Student apartment interior"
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
            Verified Student Marketplace
          </span>
          <h2 className="font-display text-3xl font-bold leading-tight">
            Manage your bookings, saved hostels, and stay reviews in one place.
          </h2>
          <p className="text-sm text-surface-300 leading-relaxed">
            Sign in as a student, property owner, or administrator to access your personalized workspace.
          </p>
        </div>

        <p className="relative z-10 text-xs text-surface-400">
          Secure JWT session authentication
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
            Sign in to your account
          </h1>
          <p className="text-sm text-surface-500 dark:text-surface-400 mb-6">
            Enter your email and password to continue.
          </p>

          {errorMsg && (
            <Alert variant="error" className="mb-5">
              {errorMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
              label="Password"
              type={showPass ? 'text' : 'password'}
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter your password"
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

            <div className="flex items-center justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" isLoading={loading} size="lg" className="w-full">
              Sign In
            </Button>
          </form>

          {/* Demo Accounts Helper */}
          <div className="mt-6 p-4 rounded-xl bg-surface-50 dark:bg-surface-800/70 border border-surface-200 dark:border-surface-700">
            <p className="text-xs font-semibold text-surface-700 dark:text-surface-200 mb-2">
              Demo Credentials (Click to fill)
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Student', email: 'rahul@test.com', pass: 'test123' },
                { label: 'Owner', email: 'amit@test.com', pass: 'test123' },
                { label: 'Admin', email: 'admin@hostelfinder.com', pass: 'admin123' },
              ].map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  onClick={() => setForm({ email: demo.email, password: demo.pass })}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-200 hover:border-primary-500 transition-colors"
                >
                  {demo.label}: {demo.email}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center mt-6 text-sm text-surface-500">
            New to HostelHub?{' '}
            <Link to="/signup" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
