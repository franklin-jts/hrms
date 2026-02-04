// customToast.js - Updated version
import React, { createContext, useState, useContext } from 'react';
import ReactDOM from 'react-dom';
import './CustomToast.css';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import { TOAST_CONFIG } from './toastconfig';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    console.warn('ToastProvider not found. Using fallback console logging.');
    
    return {
      showToast: (message, type = 'info') => {
        if (TOAST_CONFIG.USE_CUSTOM_TOAST) {
          console.log(`[Custom Toast - ${type.toUpperCase()}]: ${message}`);
        } else {
          console.log(`[Old Toast - ${type.toUpperCase()}]: ${message}`);
        }
      },
      success: (message) => console.log(`✅ ${message}`),
      error: (message) => console.log(`❌ ${message}`),
      warning: (message) => console.log(`⚠️ ${message}`),
      info: (message) => console.log(`ℹ️ ${message}`),
    };
  }
  
  return context;
};

const Toast = ({ message, type, onClose }) => {
  // Always define hooks at the top level, not conditionally
  const [isExiting, setIsExiting] = useState(false);
  
  // Early return after hooks are defined
  if (!TOAST_CONFIG.USE_CUSTOM_TOAST) return null;
  
  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose();
    }, 300);
  };
  
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon style={{ color: '#28a745', fontSize: 40 }} />;
      case 'error':
        return <ErrorIcon style={{ color: '#dc3545', fontSize: 40 }} />;
      case 'warning':
        return <WarningIcon style={{ color: '#ffc107', fontSize: 40 }} />;
      case 'info':
        return <InfoIcon style={{ color: '#17a2b8', fontSize: 40 }} />;
      default:
        return <InfoIcon style={{ color: '#17a2b8', fontSize: 40 }} />;
    }
  };

  const getBgColor = () => {
    switch (type) {
      case 'success': return '#d4edda';
      case 'error': return '#f8d7da';
      case 'warning': return '#fff3cd';
      case 'info': return '#d1ecf1';
      default: return '#d1ecf1';
    }
  };

  const getTextColor = () => {
    switch (type) {
      case 'success': return '#155724';
      case 'error': return '#721c24';
      case 'warning': return '#856404';
      case 'info': return '#0c5460';
      default: return '#0c5460';
    }
  };

  const getBorderColor = () => {
    switch (type) {
      case 'success': return '#c3e6cb';
      case 'error': return '#f5c6cb';
      case 'warning': return '#ffeaa7';
      case 'info': return '#bee5eb';
      default: return '#bee5eb';
    }
  };

  return ReactDOM.createPortal(
    <div className="custom-toast-overlay">
      <div 
        className={`custom-toast-container ${isExiting ? 'toast-exit' : ''}`}
        style={{
          backgroundColor: getBgColor(),
          borderColor: getBorderColor(),
          color: getTextColor(),
        }}
      >
        <div className="custom-toast-content">
          <div className="custom-toast-icon">
            {getIcon()}
          </div>
          <div className="custom-toast-message">
            {message}
          </div>
        </div>
        <button className="custom-toast-close" onClick={handleClose}>
          <CloseIcon style={{ fontSize: 20 }} />
        </button>
      </div>
    </div>,
    document.getElementById('toast-root')
  );
};

export const ToastProvider = ({ children }) => {
  // Always define hooks at the top
  const [toasts, setToasts] = useState([]);
  
  // Early return after hooks are defined
  if (!TOAST_CONFIG.USE_CUSTOM_TOAST) {
    return <>{children}</>;
  }

  const showToast = (message, type = 'info', duration = 3000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      removeToast(id);
    }, duration);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const value = {
    showToast,
    success: (message, duration) => showToast(message, 'success', duration),
    error: (message, duration) => showToast(message, 'error', duration),
    warning: (message, duration) => showToast(message, 'warning', duration),
    info: (message, duration) => showToast(message, 'info', duration),
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </ToastContext.Provider>
  );
};