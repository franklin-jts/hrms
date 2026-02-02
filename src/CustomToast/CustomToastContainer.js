// src/components/CustomToast/CustomToast.jsx
import React from 'react';
import './CustomToast.css';

const CustomToast = ({ type = 'success', message, title, onClose }) => {
  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <svg className="toast-icon success" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z" fill="currentColor"/>
          </svg>
        );
      case 'error':
        return (
          <svg className="toast-icon error" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.47 2 2 6.47 2 12C2 17.53 6.47 22 12 22C17.53 22 22 17.53 22 12C22 6.47 17.53 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
          </svg>
        );
      case 'warning':
        return (
          <svg className="toast-icon warning" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M1 21H23L12 2L1 21ZM13 18H11V16H13V18ZM13 14H11V10H13V14Z" fill="currentColor"/>
          </svg>
        );
      case 'info':
        return (
          <svg className="toast-icon info" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM13 17H11V15H13V17ZM13 13H11V7H13V13Z" fill="currentColor"/>
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`custom-toast ${type}`}>
      <div className="toast-header">
        {getIcon()}
        <div className="toast-title">{title || type.charAt(0).toUpperCase() + type.slice(1)}</div>
        <button className="toast-close" onClick={onClose}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M14 1.41L12.59 0L7 5.59L1.41 0L0 1.41L5.59 7L0 12.59L1.41 14L7 8.41L12.59 14L14 12.59L8.41 7L14 1.41Z" fill="currentColor"/>
          </svg>
        </button>
      </div>
      <div className="toast-message">{message}</div>
    </div>
  );
};

export default CustomToast;