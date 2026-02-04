// Toast.js - Simple toast component (optional)
import React from 'react';
import './CustomToast.css';

const Toast = ({ type, message, onClose }) => {
  const getToastClass = () => {
    switch(type) {
      case 'success': return 'toast-success';
      case 'error': return 'toast-error';
      case 'warning': return 'toast-warning';
      case 'info': return 'toast-info';
      default: return 'toast-info';
    }
  };

  return (
    <div className={`custom-toast ${getToastClass()}`}>
      <div className="toast-content">
        <div className="toast-icon">
          {type === 'success' ? '✓' : 
           type === 'error' ? '✗' :
           type === 'warning' ? '⚠' : 'ℹ'}
        </div>
        <div className="toast-body">
          <div className="toast-title">
            {type === 'success' ? 'Success!' : 
             type === 'error' ? 'Error!' :
             type === 'warning' ? 'Warning!' : 'Info!'}
          </div>
          <div className="toast-message">{message}</div>
        </div>
        {onClose && (
          <button className="toast-close" onClick={onClose}>×</button>
        )}
      </div>
    </div>
  );
};

export default Toast;