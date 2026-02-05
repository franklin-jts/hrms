// src/components/GlobalToastProvider.jsx - EXACT DESIGN WITH DARK/LIGHT MODE
import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import { useSelector } from 'react-redux';

// ==================== GLOBAL FLAG SETUP ====================
if (typeof window !== 'undefined') {
  window.__DISABLE_OLD_TOAST = true;
  window.__USE_CUSTOM_TOAST = true;
  
  if (!document.getElementById('global-toast-root')) {
    const toastRoot = document.createElement('div');
    toastRoot.id = 'global-toast-root';
    document.body.appendChild(toastRoot);
  }
}

const GlobalToastContext = createContext();

export const useGlobalToast = () => {
  const context = useContext(GlobalToastContext);
  if (!context) {
    throw new Error('useGlobalToast must be used within a GlobalToastProvider');
  }
  return context;
};

// ==================== TOAST COMPONENT - EXACT DESIGN ====================
const ToastMessage = ({ message, type, title, onClose, isDarkMode = false }) => {
  const [isExiting, setIsExiting] = useState(false);
  const modalRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, 3000);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleClose = () => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  const getIconConfig = () => {
    const configs = {
      success: {
        Icon: CheckCircleIcon,
        bgColor: '#4CAF50',
        gradient: isDarkMode 
          ? 'linear-gradient(135deg, #3c2d4a 0%, #231a29 100%)'
          : 'linear-gradient(135deg, #c79ac4 0%, #ffffff 100%)',
      },
      error: {
        Icon: ErrorIcon,
        bgColor: '#F44336',
        gradient: isDarkMode
          ? 'linear-gradient(135deg, #4a2d3a 0%, #2d1a26 100%)'
          : 'linear-gradient(135deg, #E57373 0%, #EF5350 100%)',
      },
      warning: {
        Icon: WarningIcon,
        bgColor: '#FF9800',
        gradient: isDarkMode
          ? 'linear-gradient(135deg, #4a3d2d 0%, #2d2619 100%)'
          : 'linear-gradient(135deg, #FFB74D 0%, #FFA726 100%)',
      },
      info: {
        Icon: InfoIcon,
        bgColor: '#2196F3',
        gradient: isDarkMode
          ? 'linear-gradient(135deg, #2d3a4a 0%, #1a2633 100%)'
          : 'linear-gradient(135deg, #64B5F6 0%, #42A5F5 100%)',
      },
    };
    return configs[type] || configs.info;
  };

  const getDefaultTitle = () => {
    const titles = {
      success: 'Success!',
      error: 'Error!',
      warning: 'Warning!',
      info: 'Info',
    };
    return titles[type] || 'Notification';
  };

  const displayTitle = title || getDefaultTitle();
  const iconConfig = getIconConfig();

  const styles = getStyles(isDarkMode, iconConfig);

  return ReactDOM.createPortal(
    <div 
      className="global-toast-overlay" 
      onClick={handleOverlayClick}
      style={styles.overlay}
    >
      <div 
        ref={modalRef}
        className={`global-toast-modal ${type} ${isExiting ? 'toast-exiting' : ''}`}
        style={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon Circle */}
        <div style={styles.iconCircle}>
          <iconConfig.Icon style={styles.icon} />
        </div>
        
        {/* Title */}
        <h2 style={styles.title}>
          {displayTitle}
        </h2>
        
        {/* Message */}
        <p style={styles.message}>
          {message}
        </p>

        {/* Close button - optional, uncomment if needed */}
        {/* <button 
          onClick={handleClose}
          style={styles.closeButton}
          aria-label="Close"
        >
          <CloseIcon fontSize="small" />
        </button> */}
      </div>
    </div>,
    document.getElementById('global-toast-root')
  );
};

// ==================== STYLES ====================
const getStyles = (isDarkMode, iconConfig) => {
  const theme = {
    light: {
      overlay: 'rgba(0, 0, 0, 0.5)',
      modalBg: iconConfig.gradient,
      textPrimary: '#ffffff',
      textSecondary: 'rgba(255, 255, 255, 0.9)',
      closeButton: 'rgba(255, 255, 255, 0.7)',
      closeButtonHover: 'rgba(255, 255, 255, 0.9)',
    },
    dark: {
      overlay: 'rgba(0, 0, 0, 0.7)',
      modalBg: iconConfig.gradient,
      textPrimary: '#ffffff',
      textSecondary: 'rgba(255, 255, 255, 0.85)',
      closeButton: 'rgba(255, 255, 255, 0.6)',
      closeButtonHover: 'rgba(255, 255, 255, 0.8)',
    }
  };

  const colors = isDarkMode ? theme.dark : theme.light;

  return {
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: colors.overlay,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 999999,
      padding: '20px',
      backdropFilter: 'blur(4px)',
    },
    modal: {
      background: colors.modalBg,
      borderRadius: '24px',
      width: '440px',
      maxWidth: '90%',
      padding: '48px 40px',
      boxShadow: isDarkMode 
        ? '0 20px 60px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.1)' 
        : '0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.2)',
      textAlign: 'center',
      position: 'relative',
      animation: 'toastSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
    },
    iconCircle: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      backgroundColor: iconConfig.bgColor,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 24px',
      boxShadow: `0 8px 24px ${iconConfig.bgColor}40`,
    },
    icon: {
      fontSize: '40px',
      color: '#ffffff',
    },
    title: {
      margin: '0 0 16px 0',
      fontSize: '28px',
      fontWeight: 700,
      color: colors.textPrimary,
      letterSpacing: '-0.5px',
      lineHeight: 1.2,
    },
    message: {
      margin: 0,
      fontSize: '16px',
      lineHeight: 1.6,
      color: colors.textSecondary,
      fontWeight: 400,
    },
    closeButton: {
      position: 'absolute',
      top: '16px',
      right: '16px',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: colors.closeButton,
      padding: '8px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.2s',
      opacity: 0.7,
    },
  };
};

// ==================== GLOBAL TOAST PROVIDER ====================
export const GlobalToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  
  // Get theme from Redux store
  const themeStore = useSelector((state) => state.theme);
  const isDarkMode = themeStore?.theme === "dark" || !themeStore?.theme;

  // ==================== GLOBAL STYLES ====================
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const style = document.createElement('style');
      style.id = 'global-toast-styles';
      style.textContent = `
        @keyframes toastSlideUp {
          from {
            transform: translateY(40px) scale(0.9);
            opacity: 0;
          }
          to {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
        
        @keyframes toastSlideDown {
          from {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          to {
            transform: translateY(40px) scale(0.9);
            opacity: 0;
          }
        }
        
        .toast-exiting {
          animation: toastSlideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        
        .global-toast-modal button:hover {
          opacity: 1 !important;
          background-color: rgba(255, 255, 255, 0.1) !important;
        }
      `;
      
      // Remove old style if exists
      const oldStyle = document.getElementById('global-toast-styles');
      if (oldStyle) {
        oldStyle.remove();
      }
      
      document.head.appendChild(style);

      // Override window.toast
      Object.defineProperty(window, 'toast', {
        get() {
          return {
            success: (msg, options) => showToast(msg, 'success', 'Success!'),
            error: (msg, options) => showToast(msg, 'error', 'Error!'),
            warning: (msg, options) => showToast(msg, 'warning', 'Warning!'),
            info: (msg, options) => showToast(msg, 'info', 'Info'),
            warn: (msg, options) => showToast(msg, 'warning', 'Warning!'),
            dismiss: (id) => id ? removeToast(id) : setToasts([]),
          };
        },
        configurable: true,
      });
    }
  }, []);

  const showToast = (message, type = 'info', title = '') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, title }]);
    
    setTimeout(() => {
      removeToast(id);
    }, 3000);
    
    return id;
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const toastMethods = {
    success: (message, title = 'Success!') => showToast(message, 'success', title),
    error: (message, title = 'Error!') => showToast(message, 'error', title),
    warning: (message, title = 'Warning!') => showToast(message, 'warning', title),
    info: (message, title = 'Info') => showToast(message, 'info', title),
    show: (message, type = 'info', title = '') => showToast(message, type, title),
    dismiss: (id) => id ? removeToast(id) : setToasts([]),
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.globalToast = toastMethods;
    }
  }, []);

  return (
    <GlobalToastContext.Provider value={toastMethods}>
      {children}
      {toasts.map(toast => (
        <ToastMessage
          key={toast.id}
          message={toast.message}
          type={toast.type}
          title={toast.title}
          onClose={() => removeToast(toast.id)}
          isDarkMode={isDarkMode}
        />
      ))}
    </GlobalToastContext.Provider>
  );
};

export default GlobalToastProvider;