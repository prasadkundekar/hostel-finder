import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlineMail, HiOutlineKey, HiOutlineArrowLeft } from 'react-icons/hi';
import { authService } from '../services';
import { Input, Button, Alert, Card } from '../components/common';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
      toast.success('Reset instructions requested');
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to process request';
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
              Reset your password
            </h1>
            <p className="text-sm text-surface-500 dark:text-surface-400">
              Enter your registered email address to request a password reset link.
            </p>
          </div>

          {errorMsg && (
            <Alert variant="error" className="mb-4">
              {errorMsg}
            </Alert>
          )}

          {sent ? (
            <div className="space-y-5">
              <Alert variant="success" title="Request submitted">
                If an account exists for <strong>{email}</strong>, password reset instructions will be processed.
              </Alert>
              <Link to="/login" className="block">
                <Button variant="primary" className="w-full">
                  Return to Sign In
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                startIcon={<HiOutlineMail className="w-5 h-5" />}
              />
              <Button type="submit" isLoading={loading} size="lg" className="w-full">
                Request Reset Link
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

export default ForgotPassword;
