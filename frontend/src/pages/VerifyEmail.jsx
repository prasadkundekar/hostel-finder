import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HiOutlineMail, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi';
import { authService } from '../services';
import { useAuth } from '../hooks/useAuth';
import { Card, Button, Input, Alert, Spinner } from '../components/common';
import toast from 'react-hot-toast';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { user, updateUser } = useAuth();

  const [status, setStatus] = useState(token ? 'verifying' : 'idle');
  const [message, setMessage] = useState('');
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    authService
      .verifyEmail(token)
      .then(({ data }) => {
        if (!active) return;
        setStatus('success');
        setMessage(data.message || 'Your email has been verified.');
        if (data.user) {
          updateUser(data.user);
        }
      })
      .catch((err) => {
        if (!active) return;
        setStatus('error');
        setMessage(
          err.response?.data?.message || 'Verification link is invalid or has expired.'
        );
      });
    return () => {
      active = false;
    };
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleResend = async (e) => {
    e.preventDefault();
    setResending(true);
    try {
      const { data } = await authService.resendVerification(user ? undefined : resendEmail);
      toast.success(data.message || 'Verification link requested');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to send verification link');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 px-4 py-12">
      <div className="w-full max-w-md">
        <Card padding="p-8" className="text-center space-y-5">
          {status === 'verifying' && (
            <>
              <div className="flex justify-center">
                <Spinner size="lg" />
              </div>
              <h1 className="font-display text-xl font-bold text-surface-900 dark:text-white">
                Verifying your email...
              </h1>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center mx-auto">
                <HiOutlineCheckCircle className="w-7 h-7" />
              </div>
              <h1 className="font-display text-2xl font-bold text-surface-900 dark:text-white">
                Email Verified
              </h1>
              <Alert variant="success" className="text-left">
                {message}
              </Alert>
              <Link to={user ? '/dashboard' : '/login'} className="block">
                <Button className="w-full">
                  {user ? 'Go to Dashboard' : 'Sign In'}
                </Button>
              </Link>
            </>
          )}

          {(status === 'error' || status === 'idle') && (
            <>
              <div className="w-12 h-12 rounded-2xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center mx-auto">
                {status === 'error' ? (
                  <HiOutlineXCircle className="w-7 h-7 text-red-600" />
                ) : (
                  <HiOutlineMail className="w-7 h-7" />
                )}
              </div>
              <h1 className="font-display text-2xl font-bold text-surface-900 dark:text-white">
                {status === 'error' ? 'Verification Failed' : 'Verify Your Email'}
              </h1>
              {status === 'error' && (
                <Alert variant="error" className="text-left">
                  {message}
                </Alert>
              )}
              <form onSubmit={handleResend} className="space-y-3 text-left">
                {!user && (
                  <Input
                    label="Registered Email Address"
                    type="email"
                    required
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="you@example.com"
                    startIcon={<HiOutlineMail className="w-5 h-5" />}
                  />
                )}
                <Button type="submit" isLoading={resending} className="w-full">
                  Resend Verification Email
                </Button>
              </form>
              <Link
                to={user ? '/dashboard' : '/login'}
                className="inline-block text-sm font-medium text-primary-600 hover:underline"
              >
                {user ? 'Return to Dashboard' : 'Back to Sign In'}
              </Link>
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default VerifyEmail;
