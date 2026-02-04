// src/CustomToast/CustomToastContainer.js
import React from 'react';
import './CustomToast.css';

const CustomToastContainer = ({ toast, removeToast }) => {
  if (!toast) return null;

  const { type, message } = toast;

  // Styles for centered toast (2x4 size - approx 200x400px)
  const getToastStyles = () => {
    switch(type) {
      case 'success':
        return {
          backgroundColor: '#d1fae5',
          border: '1px solid #10b981',
          color: '#065f46'
        };
      case 'error':
        return {
          backgroundColor: '#f8e2fe',
          border: '1px solid #ef4444',
          color: '#7f1d1d'
        };
      case 'warning':
        return {
          backgroundColor: '#fef3c7',
          border: '1px solid #f59e0b',
          color: '#92400e'
        };
      case 'info':
        return {
          backgroundColor: '#dbeafe',
          border: '1px solid #3b82f6',
          color: '#1e40af'
        };
      default:
        return {
          backgroundColor: '#f3f4f6',
          border: '1px solid #6b7280',
          color: '#374151'
        };
    }
  };

  const getTitle = () => {
    switch(type) {
      case 'success': return 'Success!';
      case 'error': return 'Error!';
      case 'warning': return 'Warning!';
      case 'info': return 'Info';
      default: return 'Notification';
    }
  };

  const getIcon = () => {
    switch(type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'warning': return '⚠';
      case 'info': return 'ℹ';
      default: return '📢';
    }
  };

  const getIconColor = () => {
    switch(type) {
      case 'success': return '#059669';
      case 'error': return '#dc2626';
      case 'warning': return '#d97706';
      case 'info': return '#2563eb';
      default: return '#4b5563';
    }
  };

  const styles = getToastStyles();

  return (
    <div 
      className="custom-toast centered-toast"
      style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)', // This centers it perfectly
        zIndex: 9999,
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
        width: '200px',  // Approximately 2 units wide
        minHeight: '100px', // Approximately 4 units tall (adjustable)
        maxWidth: '220px',
        animation: 'fadeInScale 0.3s ease-out',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        ...styles
      }}
    >
      {/* Close button positioned absolutely at top right */}
      <button
        onClick={removeToast}
        style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          background: 'transparent',
          border: 'none',
          color: '#6b7280',
          cursor: 'pointer',
          fontSize: '20px',
          padding: '0',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '4px',
          transition: 'background-color 0.2s',
          fontWeight: '300'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
      >
        ×
      </button>
      
      {/* Icon */}
      <div style={{
        fontSize: '32px',
        fontWeight: 'bold',
        color: getIconColor(),
        marginBottom: '12px',
        marginTop: '8px'
      }}>
        {getIcon()}
      </div>
      
      {/* Title */}
      <div style={{
        fontSize: '18px',
        fontWeight: '700',
        color: getIconColor(),
        lineHeight: '1.4',
        marginBottom: '8px'
      }}>
        {getTitle()}
      </div>
      
      {/* Message */}
      <div style={{
        fontSize: '13px',
        lineHeight: '1.4',
        color: styles.color,
        fontWeight: '400',
        wordBreak: 'break-word'
      }}>
        {message}
      </div>
    </div>
  );
};

export default CustomToastContainer;