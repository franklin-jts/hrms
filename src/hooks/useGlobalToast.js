// src/hooks/useGlobalToast.js
import { useEffect } from 'react';
import { useToast } from '../CustomToast/ToastContext';

export const useGlobalToast = () => {
  const toast = useToast();

  useEffect(() => {
    // Make toast available globally
    if (typeof window !== 'undefined') {
      window.showToast = toast.showToast;
      window.showToastSuccess = toast.showSuccess;
      window.showToastError = toast.showError;
      window.showToastWarning = toast.showWarning;
      window.showToastInfo = toast.showInfo;
      window.removeToast = toast.removeToast;
      window.clearAllToasts = toast.clearAll;
    }

    return () => {
      if (typeof window !== 'undefined') {
        delete window.showToast;
        delete window.showToastSuccess;
        delete window.showToastError;
        delete window.showToastWarning;
        delete window.showToastInfo;
        delete window.removeToast;
        delete window.clearAllToasts;
      }
    };
  }, [toast]);

  return toast;
};