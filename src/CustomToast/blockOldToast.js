// src/CustomToast/blockOldToast.js
import { TOAST_CONFIG } from './toastconfig';

// Monkey patch the old toast to block it
if (TOAST_CONFIG.DISABLE_OLD_TOAST && typeof window !== 'undefined') {
  // Block react-toastify if it tries to load
  const originalToast = window.toast;
  window.toast = TOAST_CONFIG.DISABLE_OLD_TOAST ? {
    success: () => console.warn('Old toast is disabled. Use custom toast.'),
    error: () => console.warn('Old toast is disabled. Use custom toast.'),
    warning: () => console.warn('Old toast is disabled. Use custom toast.'),
    info: () => console.warn('Old toast is disabled. Use custom toast.'),
  } : originalToast;
}