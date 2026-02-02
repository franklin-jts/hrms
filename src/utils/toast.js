// src/utils/toast.js
import { toast } from '../hooks/ToastContext';

// Common toast patterns for your application
export const toastUtils = {
  // Success toasts
  success: (message, title = 'Success') => {
    return toast.success(message, { title });
  },
  
  // Error toasts
  error: (message, title = 'Error!') => {
    return toast.error(message, { title });
  },
  
  // Warning toasts
  warning: (message, title = 'Warning') => {
    return toast.warning(message, { title });
  },
  
  // Info toasts
  info: (message, title = 'Info') => {
    return toast.info(message, { title });
  },
  
  // Specific application toasts
  noChangesMade: () => {
    return toast.error('No changes made or break not found', { 
      title: 'Error!',
      duration: 4000 
    });
  },
  
  savedSuccessfully: (itemName = 'item') => {
    return toast.success(`${itemName} saved successfully`, {
      title: 'Success',
      duration: 3000
    });
  },
  
  deletedSuccessfully: (itemName = 'item') => {
    return toast.success(`${itemName} deleted successfully`, {
      title: 'Success',
      duration: 3000
    });
  },
  
  updatedSuccessfully: (itemName = 'item') => {
    return toast.success(`${itemName} updated successfully`, {
      title: 'Success',
      duration: 3000
    });
  },
  
  validationError: (message = 'Please check your input') => {
    return toast.error(message, {
      title: 'Validation Error',
      duration: 4000
    });
  },
  
  serverError: (message = 'Something went wrong with the server') => {
    return toast.error(message, {
      title: 'Server Error',
      duration: 5000
    });
  },
  
  networkError: () => {
    return toast.error('Please check your internet connection', {
      title: 'Network Error',
      duration: 4000
    });
  },
  
  loading: (message = 'Loading...', title = 'Please wait') => {
    return toast.info(message, {
      title,
      duration: 0 // No auto-close
    });
  },
  
  dismiss: (toastId) => {
    if (typeof window !== 'undefined' && window.removeToast) {
      window.removeToast(toastId);
    }
  },
  
  clearAll: () => {
    if (typeof window !== 'undefined' && window.clearAllToasts) {
      window.clearAllToasts();
    }
  }
};

export default toastUtils;