// src/CustomToast/toastWrapper.js
import { TOAST_CONFIG } from './toastconfig';
import { useToast } from './ToastContext';

// This is a wrapper that checks the flag and decides which toast to use
export const useToastWrapper = () => {
  const customToast = useToast();
  
  // If custom toast is enabled, use it
  if (TOAST_CONFIG.USE_CUSTOM_TOAST) {
    return customToast;
  }
  
  // If custom toast is disabled, return a mock that does nothing
  // This will stop all toast calls
  if (TOAST_CONFIG.DISABLE_OLD_TOAST) {
    return {
      showToast: () => {},
      success: () => {},
      error: () => {},
      warning: () => {},
      info: () => {},
    };
  }
  
  return customToast;
};