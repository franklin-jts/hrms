// src/hooks/useGlobalToast.js
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Global flag storage
let GLOBAL_STOP_OLD_TOAST = true; // Default: stop old toasts
let currentToastId = null;
let toastQueue = [];
let isProcessingQueue = false;

export const setGlobalToastConfig = (config = {}) => {
  if (config.stopOldToast !== undefined) {
    GLOBAL_STOP_OLD_TOAST = config.stopOldToast;
  }
};

export const useGlobalToast = (options = {}) => {
  // Local config overrides global
  const stopOldToast = options.stopOldToast !== undefined 
    ? options.stopOldToast 
    : GLOBAL_STOP_OLD_TOAST;

  const processQueue = () => {
    if (toastQueue.length === 0 || isProcessingQueue) return;
    
    isProcessingQueue = true;
    const { type, message, opts } = toastQueue.shift();
    
    // Create the toast
    const toastId = toast[type](message, {
      ...opts,
      onClose: () => {
        isProcessingQueue = false;
        if (opts.onClose) opts.onClose();
        processQueue(); // Process next in queue
      }
    });
    
    currentToastId = toastId;
  };

  const showToast = (type, message, opts = {}) => {
    const toastOptions = {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "colored",
      ...opts
    };

    // If we should stop old toast, dismiss current one
    if (stopOldToast && currentToastId) {
      toast.dismiss(currentToastId);
      currentToastId = null;
    }

    // If a toast is currently showing and we're not stopping old ones, queue it
    if (currentToastId && !stopOldToast) {
      toastQueue.push({ type, message, opts: toastOptions });
      return null;
    }

    // Show new toast
    const toastId = toast[type](message, {
      ...toastOptions,
      onClose: () => {
        currentToastId = null;
        isProcessingQueue = false;
        processQueue();
        if (toastOptions.onClose) toastOptions.onClose();
      }
    });

    currentToastId = toastId;
    return toastId;
  };

  return {
    // Main toast methods
    success: (message, opts = {}) => showToast('success', message, opts),
    error: (message, opts = {}) => showToast('error', message, opts),
    warning: (message, opts = {}) => showToast('warning', message, opts),
    info: (message, opts = {}) => showToast('info', message, opts),
    
    // Control methods
    dismiss: () => {
      if (currentToastId) {
        toast.dismiss(currentToastId);
        currentToastId = null;
      }
    },
    clearAll: () => {
      toast.dismiss();
      currentToastId = null;
      toastQueue = [];
      isProcessingQueue = false;
    },
    
    // Queue management
    getQueueLength: () => toastQueue.length,
    clearQueue: () => {
      toastQueue = [];
    },
    
    // Config methods
    setStopOldToast: (value) => {
      setGlobalToastConfig({ stopOldToast: value });
    },
    getStopOldToast: () => stopOldToast,
  };
};