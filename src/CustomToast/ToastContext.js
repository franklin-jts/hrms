// src/contexts/ToastContext.jsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import ReactDOM from 'react-dom';
import CustomToast from './CustomToastContainer';

const ToastContext = createContext(null);

const ToastContainer = ({ toasts, removeToast }) => {
  const position = 'top-right'; // or get from context

  const getContainerStyles = () => {
    switch (position) {
      case 'top-right':
        return {
          top: '20px',
          right: '20px',
          alignItems: 'flex-end'
        };
      case 'top-left':
        return {
          top: '20px',
          left: '20px',
          alignItems: 'flex-start'
        };
      case 'bottom-right':
        return {
          bottom: '20px',
          right: '20px',
          alignItems: 'flex-end'
        };
      case 'bottom-left':
        return {
          bottom: '20px',
          left: '20px',
          alignItems: 'flex-start'
        };
      case 'top-center':
        return {
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          alignItems: 'center'
        };
      default:
        return {
          top: '20px',
          right: '20px',
          alignItems: 'flex-end'
        };
    }
  };

  return ReactDOM.createPortal(
    <div 
      className="toast-container"
      style={{
        position: 'fixed',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        ...getContainerStyles()
      }}
    >
      {toasts.map((toast) => (
        <CustomToast
          key={toast.id}
          type={toast.type}
          message={toast.message}
          title={toast.title}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>,
    document.body
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ type = 'success', message, title, duration = 5000 }) => {
    const id = Date.now() + Math.random();
    const newToast = { id, type, message, title, duration };
    
    setToasts((prevToasts) => [...prevToasts, newToast]);

    // Auto remove after duration
    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prevToasts) => prevToasts.filter((toast) => toast.id !== id));
  }, []);

  const showSuccess = useCallback((message, options = {}) => {
    return addToast({ type: 'success', message, ...options });
  }, [addToast]);

  const showError = useCallback((message, options = {}) => {
    return addToast({ type: 'error', message, ...options });
  }, [addToast]);

  const showWarning = useCallback((message, options = {}) => {
    return addToast({ type: 'warning', message, ...options });
  }, [addToast]);

  const showInfo = useCallback((message, options = {}) => {
    return addToast({ type: 'info', message, ...options });
  }, [addToast]);

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider
      value={{
        showToast: addToast,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        removeToast,
        clearAll,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

// Global function for easy access
export const toast = {
  success: (message, options = {}) => {
    if (typeof window !== 'undefined' && window.showToastSuccess) {
      return window.showToastSuccess(message, options);
    }
    console.warn('Toast not initialized');
    return null;
  },
  error: (message, options = {}) => {
    if (typeof window !== 'undefined' && window.showToastError) {
      return window.showToastError(message, options);
    }
    console.warn('Toast not initialized');
    return null;
  },
  warning: (message, options = {}) => {
    if (typeof window !== 'undefined' && window.showToastWarning) {
      return window.showToastWarning(message, options);
    }
    console.warn('Toast not initialized');
    return null;
  },
  info: (message, options = {}) => {
    if (typeof window !== 'undefined' && window.showToastInfo) {
      return window.showToastInfo(message, options);
    }
    console.warn('Toast not initialized');
    return null;
  },
};