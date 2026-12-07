import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { HiOutlineLockClosed, HiOutlineKey, HiOutlineArrowLeft, HiOutlineEye, HiOutlineEyeOff } from 'react-icons/hi';
import { authService } from '../services';
import { Input, Button, Alert, Card } from '../components/common';
import toast from 'react-hot-toast';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!token) {
      setErrorMsg('Reset token is missing from the link.');
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
      setErrorMsg('Password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await authService.resetPassword(token, password);
      setDone(true);
      toast.success(data.message || 'Password reset successful');
    } catch (err) {
      const msg =
        err.response?.data?.errors?.[0]?.message ||
        err.response?.data?.message ||
        'Reset link is invalid or expired';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 px-4 py-12">
      <div className="w-full max-w-md">
        <Card padding="p-8">
          <div className="w-12 h-12 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center mx-auto mb-5">
            <HiOutlineKey className="w-6 h-6" />
          </div>

          <div className="text-center mb-6">
            <h1 className="font-display text-2xl font-bold text-surface-900 dark:text-white mb-1.5">
              Set a new password
            </h1>
            <p className="text-sm text-surface-500 dark:text-surface-400">
              Choose a strong password for your HostelHub account.
            </p>
          </div>

          {errorMsg && (
            <Alert variant="error" className="mb-4">
              {errorMsg}
            </Alert>
          )}

          {done ? (
            <div className="space-y-5">
              <Alert variant="success" title="Password updated">
                Your password has been reset and existing sessions have been signed out.
              </Alert>
              <Button className="w-full" onClick={() => navigate('/login')}>
                Continue to Sign In
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="New Password"
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 chars with letter & number"
                startIcon={<HiOutlineLockClosed className="w-5 h-5" />}
                endIcon={
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="text-surface-400 hover:text-surface-600"
                  >
                    {showPass ? <HiOutlineEyeOff className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
                  </button>
                }
              />
              <Input
                label="Confirm New Password"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                startIcon={<HiOutlineLockClosed className="w-5 h-5" />}
              />
              <Button type="submit" isLoading={loading} size="lg" className="w-full">
                Reset Password
              </Button>
              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-surface-600 dark:text-surface-300 hover:text-primary-600"
                >
                  <HiOutlineArrowLeft className="w-4 h-4" /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;

