const ROLE_DISPLAY_NAMES: Record<string, string> = {
  organization_admin: "Organization Admin",
  organization_subadmin: "Organization Sub-Admin",
  super_admin: "Super Admin",
  agent: "Agent",
  admin: "Admin",
};

function titleCaseWords(value: string): string {
  return value
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function formatRoleDisplayName(
  roleCode?: string | null,
  roleName?: string | null,
  fallback = "User"
): string {
  const normalizedCode = roleCode?.toLowerCase().trim();
  if (normalizedCode && ROLE_DISPLAY_NAMES[normalizedCode]) {
    return ROLE_DISPLAY_NAMES[normalizedCode];
  }

  const normalizedName = roleName?.toLowerCase().trim();
  if (normalizedName && ROLE_DISPLAY_NAMES[normalizedName]) {
    return ROLE_DISPLAY_NAMES[normalizedName];
  }

  if (roleName && !roleName.includes("_")) {
    return roleName;
  }

  if (roleCode) {
    return titleCaseWords(roleCode);
  }

  if (roleName) {
    return titleCaseWords(roleName);
  }

  return fallback;
}
