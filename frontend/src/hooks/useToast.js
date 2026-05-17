import { useCallback } from 'react';
import toast from 'react-hot-toast';

export const useToast = () => {
  const success = useCallback((message) => {
    toast.success(message, {
      duration: 3000,
      position: 'top-right',
      style: {
        background: '#10b981',
        color: '#fff',
      },
    });
  }, []);

  const error = useCallback((message) => {
    toast.error(message, {
      duration: 3000,
      position: 'top-right',
      style: {
        background: '#ef4444',
        color: '#fff',
      },
    });
  }, []);

  const info = useCallback((message) => {
    toast('ℹ️ ' + message, {
      duration: 3000,
      position: 'top-right',
    });
  }, []);

  const warning = useCallback((message) => {
    toast('⚠️ ' + message, {
      duration: 3000,
      position: 'top-right',
    });
  }, []);

  const loading = useCallback((message) => {
    return toast.loading(message, {
      position: 'top-right',
    });
  }, []);

  const promise = useCallback((promise, messages) => {
    return toast.promise(promise, messages, {
      position: 'top-right',
    });
  }, []);

  const dismiss = useCallback((toastId) => {
    toast.dismiss(toastId);
  }, []);

  return { success, error, info, warning, loading, promise, dismiss };
};
