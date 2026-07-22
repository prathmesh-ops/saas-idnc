/**
 * JSON-LD Utilities - Main Export
 */

export * from './types';
export * from './generators';

// Re-export commonly used functions
export {
  generateSuperAdminOrganization,
  generateDNCOrganization,
  generateWebSite,
  generateWebPage,
  generateBreadcrumbs,
  generateDNCSoftwareApp,
  generateDNCVerificationService,
  generateFAQPage,
  generateDashboardSchema,
  generateOrganizationsSchema,
  generateVerificationPageSchema,
  generateLoginPageSchema,
  schemaToScriptTag,
} from './generators';
