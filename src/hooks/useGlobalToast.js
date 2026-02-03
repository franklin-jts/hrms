// src/hooks/useGlobalToast.js
import { useEffect } from 'react';
import { featureFlags } from '../services/config';

export const useGlobalToast = () => {
  useEffect(() => {
    // This hook should initialize global toast functions
    if (typeof window !== 'undefined') {
      if (featureFlags.useNewToastSystem) {
        // For new system - will be set by ToastProvider
        console.log('Using NEW toast system');
      } else {
        // For old system - ensure old toast is available
        console.log('Using OLD toast system');
        
        // If old toast doesn't exist, create a mock
        if (!window.oldToast) {
          window.oldToast = {
            success: (msg) => console.log('OLD Toast Success:', msg),
            error: (msg) => console.log('OLD Toast Error:', msg),
            warning: (msg) => console.log('OLD Toast Warning:', msg),
            info: (msg) => console.log('OLD Toast Info:', msg),
          };
        }
      }
    }
  }, []);
};