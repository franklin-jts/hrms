// src/vanillaToastInterceptor.js - DEBUG VERSION
console.log('🚀 [DEBUG] Initializing toast system...');

if (typeof window !== 'undefined') {
  
  // 1. Create container
  if (!document.getElementById('global-toast-root')) {
    console.log('📦 Creating toast container...');
    const toastRoot = document.createElement('div');
    toastRoot.id = 'global-toast-root';
    toastRoot.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 99999;
    `;
    document.body.appendChild(toastRoot);
    console.log('✅ Toast container created');
  } else {
    console.log('📦 Toast container already exists');
  }
  
  // 2. Add essential styles
  if (!document.getElementById('toast-styles')) {
    console.log('🎨 Adding toast styles...');
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
      /* Hide old toasts */
      .Toastify, .Toastify__toast-container, .Toastify__toast,
      [class*="Toastify"], [class*="toastify"], [class*="react-toastify"] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
      
      /* Modal toast styles */
      .global-centered-toast-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 100000;
        pointer-events: auto;
        animation: toastFadeIn 0.3s ease;
      }
      
      .global-toast-modal {
        background: white;
        border-radius: 8px;
        width: 400px;
        max-width: 90%;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
        overflow: hidden;
        border-top: 4px solid;
        animation: toastSlideUp 0.3s ease;
      }
      
      .global-toast-modal.success { border-top-color: #4CAF50; }
      .global-toast-modal.error { border-top-color: #F44336; }
      .global-toast-modal.warning { border-top-color: #FF9800; }
      .global-toast-modal.info { border-top-color: #2196F3; }
      
      .toast-modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 24px 12px;
        border-bottom: 1px solid #f0f0f0;
      }
      
      .toast-modal-title {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        color: #333;
      }
      
      .toast-modal-close-btn {
        background: none;
        border: none;
        cursor: pointer;
        color: #666;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 20px;
      }
      
      .toast-modal-body {
        padding: 20px 24px;
      }
      
      .toast-modal-message {
        margin: 0;
        font-size: 15px;
        color: #555;
        line-height: 1.5;
      }
      
      .toast-modal-footer {
        padding: 16px 24px 20px;
        text-align: right;
        border-top: 1px solid #f0f0f0;
        background: #fafafa;
      }
      
      .toast-modal-ok-btn {
        background: #007bff;
        color: white;
        border: none;
        padding: 8px 20px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 14px;
      }
      
      @keyframes toastFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes toastSlideUp {
        from {
          transform: translateY(30px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
      
      @keyframes toastSlideDown {
        from {
          transform: translateY(0);
          opacity: 1;
        }
        to {
          transform: translateY(30px);
          opacity: 0;
        }
      }
      
      .toast-modal-exiting {
        animation: toastSlideDown 0.3s ease forwards;
      }
    `;
    document.head.appendChild(style);
    console.log('✅ Toast styles added');
  } else {
    console.log('🎨 Toast styles already exist');
  }
  
  // 3. Create toast function
  const showToast = (message, type = 'info', title = '') => {
    console.log(`🎯 [DEBUG] Creating ${type} toast:`, message);
    
    const id = 'toast-' + Date.now();
    
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'global-centered-toast-overlay';
    overlay.innerHTML = `
      <div class="global-toast-modal ${type}">
        <div class="toast-modal-header">
          <h2 class="toast-modal-title">${title || (type === 'success' ? 'Success!' : type === 'error' ? 'Error!' : type === 'warning' ? 'Warning!' : 'Info')}</h2>
          <button class="toast-modal-close-btn">×</button>
        </div>
        <div class="toast-modal-body">
          <p class="toast-modal-message">${message}</p>
        </div>
        <div class="toast-modal-footer">
          <button class="toast-modal-ok-btn">OK</button>
        </div>
      </div>
    `;
    
    console.log('📝 Toast HTML created');
    
    // Add event listeners
    const closeBtn = overlay.querySelector('.toast-modal-close-btn');
    const okBtn = overlay.querySelector('.toast-modal-ok-btn');
    
    const removeToast = () => {
      console.log('🗑️ Removing toast');
      overlay.classList.add('toast-modal-exiting');
      setTimeout(() => {
        if (overlay.parentNode) {
          overlay.remove();
          console.log('✅ Toast removed from DOM');
        }
      }, 300);
    };
    
    closeBtn.addEventListener('click', removeToast);
    okBtn.addEventListener('click', removeToast);
    
    // Auto remove
    setTimeout(removeToast, 3000);
    
    // Add to DOM
    const container = document.getElementById('global-toast-root');
    if (container) {
      container.appendChild(overlay);
      console.log('✅ Toast added to container');
      console.log('📦 Container now has', container.children.length, 'children');
    } else {
      console.error('❌ ERROR: Toast container not found!');
    }
    
    return id;
  };
  
  // 4. Create toast methods
  const toastMethods = {
    success: (msg, title) => {
      console.log('✅ [SUCCESS] Toast called:', msg);
      return showToast(msg, 'success', title);
    },
    error: (msg, title) => {
      console.log('❌ [ERROR] Toast called:', msg);
      return showToast(msg, 'error', title);
    },
    warning: (msg, title) => {
      console.log('⚠️ [WARNING] Toast called:', msg);
      return showToast(msg, 'warning', title);
    },
    info: (msg, title) => {
      console.log('ℹ️ [INFO] Toast called:', msg);
      return showToast(msg, 'info', title);
    },
  };
  
  // 5. Make available globally
  window.globalToast = toastMethods;
  window.showModalToast = showToast;
  console.log('🌐 window.globalToast set:', Object.keys(toastMethods));
  
  // 6. Intercept window.toast if it exists
  try {
    const originalToast = window.toast;
    if (originalToast) {
      console.log('🎯 Found existing window.toast, intercepting...');
      window._originalToast = originalToast;
      
      window.toast = {
        success: (msg, options) => {
          console.log('🎯 Intercepted toast.success():', msg);
          toastMethods.success(msg, 'Success');
          return originalToast.success?.(msg, options);
        },
        error: (msg, options) => {
          console.log('🎯 Intercepted toast.error():', msg);
          toastMethods.error(msg, 'Error');
          return originalToast.error?.(msg, options);
        },
        warning: (msg, options) => {
          console.log('🎯 Intercepted toast.warning():', msg);
          toastMethods.warning(msg, 'Warning');
          return originalToast.warning?.(msg, options);
        },
        info: (msg, options) => {
          console.log('🎯 Intercepted toast.info():', msg);
          toastMethods.info(msg, 'Info');
          return originalToast.info?.(msg, options);
        },
      };
      console.log('✅ window.toast intercepted');
    } else {
      console.log('ℹ️ No existing window.toast found');
    }
  } catch (e) {
    console.log('⚠️ Could not intercept window.toast:', e.message);
  }
  
  console.log('✅ [DEBUG] Toast system ready');
  console.log('👉 Test with: window.globalToast.success("Hello!")');
}