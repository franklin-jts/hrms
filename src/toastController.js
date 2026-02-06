let toastApi = null;

export const registerToast = (api) => {
  toastApi = api;
};

export const toast = {
  success: (msg) => toastApi?.success(msg),
  error: (msg) => toastApi?.error(msg),
  warning: (msg) => toastApi?.warning(msg),
  info: (msg) => toastApi?.info(msg),
  dismiss: () => toastApi?.dismiss(),
};
