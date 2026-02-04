// src/CustomToast/ToastContainerWrapper.js
import React from 'react';
import { TOAST_CONFIG } from './toastconfig';

// This component conditionally renders the old ToastContainer
const ToastContainerWrapper = (props) => {
  if (TOAST_CONFIG.DISABLE_OLD_TOAST) {
    // Don't render anything if old toast is disabled
    return null;
  }
  
  // Only import react-toastify if not disabled
  const { ToastContainer } = require('react-toastify');
  return <ToastContainer {...props} />;
};

export default ToastContainerWrapper;