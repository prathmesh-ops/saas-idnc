/**
 * Organization ID Helper
 * Provides consistent organization ID resolution across the application
 */

/**
 * Get organization ID based on current domain
 * @returns Organization ID (1 for staging, 41 for all others)
 */
export const getOrganizationId = (): string => {
  const currentDomain = typeof window !== 'undefined' ? window.location.hostname : '';
  
  if (
    currentDomain === "idnc-staging.westusadnc.com" ||
    currentDomain.startsWith("idnc-staging.") ||
    currentDomain === "westusadnc.com" ||
    currentDomain.endsWith(".westusadnc.com")
  ) {
    return "1"; // Staging/production westusadnc environment
  } else {
    return "41"; // All other domains
  }
};

/**
 * Get organization ID as number
 * @returns Organization ID as number (1 for staging, 41 for all others)
 */
export const getOrganizationIdNumber = (): number => {
  return parseInt(getOrganizationId());
};

/**
 * Check if current environment is staging
 * @returns true if staging environment
 */
export const isStagingEnvironment = (): boolean => {
  const currentDomain = typeof window !== 'undefined' ? window.location.hostname : '';
  
  return (
    currentDomain === "idnc-staging.westusadnc.com" ||
    currentDomain.startsWith("idnc-staging.") ||
    currentDomain === "westusadnc.com" ||
    currentDomain.endsWith(".westusadnc.com")
  );
};
