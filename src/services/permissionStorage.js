const safeParseLocalStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (error) {
    localStorage.removeItem(key);
    return fallback;
  }
};

const getStoredUser = () => {
  const user = safeParseLocalStorage("user_data", {});
  return user && typeof user === "object" ? user : {};
};

const getStoredPermissions = () => {
  const permissions = safeParseLocalStorage("userPermissions", []);
  return Array.isArray(permissions) ? permissions : [];
};

const getAccessModules = () =>
  String(getStoredUser().accessModules || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const setStoredPermissions = (permissions) => {
  localStorage.setItem(
    "userPermissions",
    JSON.stringify(Array.isArray(permissions) ? permissions : [])
  );
};

const setStoredUser = (user) => {
  localStorage.setItem("user_data", JSON.stringify(user || {}));
};

const isEnabled = (value) =>
  value === true || value === 1 || value === "1" || value === "true";

const getPostLoginModuleRoute = (
  user = getStoredUser(),
  permissions = getStoredPermissions()
) => {
  const accessModules = String(user?.accessModules || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const dashboardModule = Array.isArray(permissions)
    ? permissions.find((module) => {
        const moduleMatches =
          module?.moduleName?.toLowerCase().trim() === "dashboard";
        const isMainModule =
          module?.isMainModule === undefined
            ? true
            : isEnabled(module.isMainModule);
        const isActive =
          module?.status === undefined ? true : isEnabled(module.status);

        return moduleMatches && isMainModule && isActive;
      })
    : null;

  if (dashboardModule && isEnabled(dashboardModule.view)) {
    return "/dashboard";
  }

  const moduleRoutes = [
    { moduleId: "1", path: "/empmanagement#0" },
    { moduleId: "2", path: "/attendance#live" },
    { moduleId: "3", path: "/payroll#payroll-configurations" },
    { moduleId: "7", path: "/tracking" },
    { moduleId: "4", path: "/performance-management" },
    { moduleId: "5", path: "/raining-list" },
    { moduleId: "6", path: "/reports" },
  ];

  const matchedRoute = moduleRoutes.find((item) =>
    accessModules.includes(item.moduleId)
  );

  return matchedRoute?.path || "/dashboard";
};

export {
  getAccessModules,
  getPostLoginModuleRoute,
  getStoredPermissions,
  getStoredUser,
  setStoredPermissions,
  setStoredUser,
};
