// // src/CustomToast/toastWrapper.js
// import { TOAST_CONFIG } from './toastconfig';

// // Create a mock toast object that blocks all old toast calls
// const mockToast = {
//   success: () => {
//     if (TOAST_CONFIG.DISABLE_OLD_TOAST) {
//       console.warn('Old toast is disabled. Use custom toast.');
//     }
//   },
//   error: () => {
//     if (TOAST_CONFIG.DISABLE_OLD_TOAST) {
//       console.warn('Old toast is disabled. Use custom toast.');
//     }
//   },
//   warning: () => {
//     if (TOAST_CONFIG.DISABLE_OLD_TOAST) {
//       console.warn('Old toast is disabled. Use custom toast.');
//     }
//   },
//   info: () => {
//     if (TOAST_CONFIG.DISABLE_OLD_TOAST) {
//       console.warn('Old toast is disabled. Use custom toast.');
//     }
//   },
//   // Add all other toast methods
//   dismiss: () => {},
//   isActive: () => false,
//   update: () => {},
//   done: () => {},
//   onChange: () => {},
//   promise: () => Promise.resolve(),
// };

// // Export the mock toast
// export const toast = TOAST_CONFIG.DISABLE_OLD_TOAST ? mockToast : null;

// // Export a hook that returns custom toast functions
// export const useToastWrapper = () => {
//   // Import dynamically to avoid circular dependencies
//   const { useToast } = require('./ToastContext');
//   const customToast = useToast();
  
//   return {
//     success: (message) => {
//       if (TOAST_CONFIG.USE_CUSTOM_TOAST) {
//         customToast.success(message);
//       } else if (!TOAST_CONFIG.DISABLE_OLD_TOAST) {
//         // This won't execute if DISABLE_OLD_TOAST is true
//         console.log('Old toast would show:', message);
//       }
//     },
//     error: (message) => {
//       if (TOAST_CONFIG.USE_CUSTOM_TOAST) {
//         customToast.error(message);
//       } else if (!TOAST_CONFIG.DISABLE_OLD_TOAST) {
//         console.log('Old toast would show:', message);
//       }
//     },
//     warning: (message) => {
//       if (TOAST_CONFIG.USE_CUSTOM_TOAST) {
//         customToast.warning(message);
//       } else if (!TOAST_CONFIG.DISABLE_OLD_TOAST) {
//         console.log('Old toast would show:', message);
//       }
//     },
//     info: (message) => {
//       if (TOAST_CONFIG.USE_CUSTOM_TOAST) {
//         customToast.info(message);
//       } else if (!TOAST_CONFIG.DISABLE_OLD_TOAST) {
//         console.log('Old toast would show:', message);
//       }
//     },
//     showToast: (message, type = 'info') => {
//       if (TOAST_CONFIG.USE_CUSTOM_TOAST) {
//         customToast.showToast(message, type);
//       } else if (!TOAST_CONFIG.DISABLE_OLD_TOAST) {
//         console.log(`Old toast would show [${type}]:`, message);
//       }
//     },
//   };
// };