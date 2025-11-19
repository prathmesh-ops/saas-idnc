/**
 * JSON-LD Schema Generators
 * Factory functions to generate structured data for different page types
 */

import type {
  Organization,
  WebSite,
  WebPage,
  BreadcrumbList,
  ListItem,
  SoftwareApplication,
  FAQPage,
  Question,
  Service,
  JsonLdSchema,
} from './types';

// Base URLs
const SUPER_ADMIN_BASE_URL = 'https://idnc.onpointsoft.com';
const DNC_BASE_URL_TEMPLATE = 'https://{subdomain}.onpointsoft.com';

/**
 * Generate Organization schema for Super Admin platform
 */
export function generateSuperAdminOrganization(): Organization {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'SaaS IDNC - Multi-Tenant Platform',
    url: SUPER_ADMIN_BASE_URL,
    logo: `${SUPER_ADMIN_BASE_URL}/logo.png`,
    description: 'Enterprise-grade multi-tenant Do Not Call (DNC) management platform for organizations',
    email: 'support@onpointsoft.com',
    sameAs: [
      'https://www.linkedin.com/company/onpointsoft',
      'https://twitter.com/onpointsoft',
    ],
    foundingDate: '2024',
  };
}

/**
 * Generate Organization schema for DNC tenant
 */
export function generateDNCOrganization(subdomain: string, orgName?: string): Organization {
  const baseUrl = DNC_BASE_URL_TEMPLATE.replace('{subdomain}', subdomain);
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: orgName || `${subdomain} - DNC Shield`,
    url: baseUrl,
    logo: `${baseUrl}/dnc-logo.png`,
    description: 'Do Not Call (DNC) management and compliance system',
    email: `support@${subdomain}.onpointsoft.com`,
  };
}

/**
 * Generate WebSite schema with search action
 */
export function  generateWebSite(
  name: string,
  url: string,
  description: string,
  searchUrl?: string
): WebSite {
  const schema: WebSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name,
    url,
    description,
  };

  if (searchUrl) {
    schema.potentialAction = {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${searchUrl}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    };
  }

  return schema;
}

/**
 * Generate WebPage schema
 */
export function generateWebPage(
  name: string,
  url: string,
  description?: string
): WebPage {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    url,
    description,
  };
}

/**
 * Generate BreadcrumbList schema
 */
export function generateBreadcrumbs(
  items: Array<{ name: string; url?: string }>
): BreadcrumbList {
  const listItems: ListItem[] = items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: listItems,
  };
}

/**
 * Generate SoftwareApplication schema for DNC platform
 */
export function generateDNCSoftwareApp(subdomain?: string): SoftwareApplication {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'DNC Shield - Do Not Call Management',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web Browser',
    description: 'Comprehensive Do Not Call (DNC) registry management system with compliance tracking and verification',
    url: subdomain 
      ? DNC_BASE_URL_TEMPLATE.replace('{subdomain}', subdomain)
      : SUPER_ADMIN_BASE_URL,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
  };
}

/**
 * Generate Service schema for DNC verification service
 */
export function generateDNCVerificationService(subdomain: string): Service {
  const baseUrl = DNC_BASE_URL_TEMPLATE.replace('{subdomain}', subdomain);
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'DNC Number Verification Service',
    description: 'Real-time Do Not Call (DNC) number verification and compliance checking service',
    provider: generateDNCOrganization(subdomain),
    serviceType: 'Compliance Verification',
    areaServed: 'United States',
    offers: {
      '@type': 'Offer',
      availability: 'https://schema.org/InStock',
    },
  };
}

/**
 * Generate FAQPage schema
 */
export function generateFAQPage(faqs: Array<{ question: string; answer: string }>): FAQPage {
  const questions: Question[] = faqs.map(faq => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions,
  };
}

/**
 * Generate dashboard page schema with breadcrumbs
 */
export function generateDashboardSchema(
  baseUrl: string,
  dashboardType: 'super-admin' | 'dnc-admin' | 'dnc-agent',
  orgName?: string
): JsonLdSchema[] {
  const schemas: JsonLdSchema[] = [];

  // Breadcrumbs
  const breadcrumbItems = [
    { name: 'Home', url: baseUrl },
    { name: 'Dashboard', url: `${baseUrl}/dashboard` },
  ];

  if (dashboardType === 'super-admin') {
    breadcrumbItems[0].name = 'Admin Portal';
  } else if (dashboardType === 'dnc-admin') {
    breadcrumbItems[0].name = orgName || 'DNC Admin';
  } else {
    breadcrumbItems[0].name = orgName || 'DNC Agent';
  }

  schemas.push(generateBreadcrumbs(breadcrumbItems));

  // WebPage
  schemas.push(
    generateWebPage(
      `${breadcrumbItems[0].name} Dashboard`,
      `${baseUrl}/dashboard`,
      `Dashboard for ${dashboardType} with real-time analytics and management tools`
    )
  );

  return schemas;
}

/**
 * Generate organizations page schema
 */
export function generateOrganizationsSchema(): JsonLdSchema[] {
  const baseUrl = SUPER_ADMIN_BASE_URL;
  
  return [
    generateBreadcrumbs([
      { name: 'Admin Portal', url: baseUrl },
      { name: 'Organizations', url: `${baseUrl}/admin/organizations` },
    ]),
    generateWebPage(
      'Organizations Management',
      `${baseUrl}/admin/organizations`,
      'Manage all organizations in the multi-tenant DNC platform'
    ),
  ];
}

/**
 * Generate DNC verification page schema
 */
export function generateVerificationPageSchema(subdomain: string): JsonLdSchema[] {
  const baseUrl = DNC_BASE_URL_TEMPLATE.replace('{subdomain}', subdomain);
  
  return [
    generateBreadcrumbs([
      { name: 'Home', url: baseUrl },
      { name: 'Verify Number', url: `${baseUrl}/verify` },
    ]),
    generateWebPage(
      'DNC Number Verification',
      `${baseUrl}/verify`,
      'Verify phone numbers against the Do Not Call registry'
    ),
    generateDNCVerificationService(subdomain),
  ];
}

/**
 * Generate login page schema
 */
export function generateLoginPageSchema(
  baseUrl: string,
  pageType: 'super-admin' | 'dnc'
): JsonLdSchema[] {
  return [
    generateWebPage(
      `${pageType === 'super-admin' ? 'Admin' : 'DNC'} Login`,
      `${baseUrl}/login`,
      `Secure login portal for ${pageType === 'super-admin' ? 'platform administrators' : 'DNC management'}`
    ),
  ];
}

/**
 * Utility to convert schema to JSON-LD script tag
 */
export function schemaToScriptTag(schema: JsonLdSchema | JsonLdSchema[]): string {
  const schemaArray = Array.isArray(schema) ? schema : [schema];
  
  return schemaArray
    .map(s => JSON.stringify(s, null, 0))
    .join('\n');
}
