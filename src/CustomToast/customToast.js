// src/CustomToast/CustomToast.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import ReactDOM from 'react-dom';
import './CustomToast.css';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    console.error('ToastProvider not found. Wrap your app with ToastProvider.');
    return {
      showToast: () => {},
      success: () => {},
      error: () => {},
      warning: () => {},
      info: () => {},
    };
  }
  return context;
};

const Toast = ({ message, type, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return <CheckCircleIcon className="toast-icon" style={{ color: '#28a745' }} />;
      case 'error': return <ErrorIcon className="toast-icon" style={{ color: '#dc3545' }} />;
      case 'warning': return <WarningIcon className="toast-icon" style={{ color: '#ffc107' }} />;
      case 'info': return <InfoIcon className="toast-icon" style={{ color: '#17a2b8' }} />;
      default: return <InfoIcon className="toast-icon" style={{ color: '#17a2b8' }} />;
    }
  };

  const getTitle = () => {
    switch (type) {
      case 'success': return 'Success';
      case 'error': return 'Error';
      case 'warning': return 'Warning';
      case 'info': return 'Info';
      default: return 'Notification';
    }
  };

  return ReactDOM.createPortal(
    <div className="toast-overlay-center">
      <div className={`toast-modal-center ${type}`}>
        <div className="toast-modal-header">
          {getIcon()}
          <h3 className="toast-modal-title">{getTitle()}</h3>
          <button className="toast-modal-close" onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}>
            <CloseIcon />
          </button>
        </div>
        <div className="toast-modal-body">
          <p>{message}</p>
        </div>
      </div>
    </div>,
    document.getElementById('toast-root')
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const value = {
    showToast,
    success: (message) => showToast(message, 'success'),
    error: (message) => showToast(message, 'error'),
    warning: (message) => showToast(message, 'warning'),
    info: (message) => showToast(message, 'info'),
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