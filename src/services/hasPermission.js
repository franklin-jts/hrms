import { getStoredPermissions } from "./permissionStorage";

const isEnabled = (value) =>
  value === true || value === 1 || value === "1" || value === "true";

const HasPermission = (moduleName, permissionType) => {
  const userPermissions = getStoredPermissions();

  if (userPermissions.length < 1) return true;

  const normalizedModuleName = moduleName?.toLowerCase().trim();
  const module = userPermissions.find((m) => {
    const moduleMatches =
      m?.moduleName?.toLowerCase().trim() === normalizedModuleName;
    const isChildModule =
      m?.isMainModule === undefined ? true : !isEnabled(m.isMainModule);
    const isActive = m?.status === undefined ? true : isEnabled(m.status);

    return moduleMatches && isChildModule && isActive;
  });

  if (!module) return false;
  return isEnabled(module?.[permissionType]);
};

export { HasPermission };

//  && m.status === "1"
