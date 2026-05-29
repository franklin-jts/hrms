import { getStoredPermissions } from "./permissionStorage";

const isEnabled = (value) =>
  value === true || value === 1 || value === "1" || value === "true";

const HasHeaderPermission = (moduleName, permissionType) => {
  const userPermissions = getStoredPermissions();

  if (userPermissions.length < 1) return null;

  const normalizedModuleName = moduleName?.toLowerCase().trim();
  const module = userPermissions.find((m) => {
    const moduleMatches =
      m?.moduleName?.toLowerCase().trim() === normalizedModuleName;
    const isMainModule =
      m?.isMainModule === undefined ? true : isEnabled(m.isMainModule);
    const isActive = m?.status === undefined ? true : isEnabled(m.status);

    return moduleMatches && isMainModule && isActive;
  });

  if (!module) return null;

  return isEnabled(module?.[permissionType]);
};

export { HasHeaderPermission };
