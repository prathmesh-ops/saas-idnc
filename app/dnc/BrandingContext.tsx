"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import organizationService, { OrganizationBrandingInfo } from "@/services/organizationService";

interface BrandingContextType {
  branding: OrganizationBrandingInfo | null;
  loading: boolean;
  error: string | null;
}

// Default branding fallback
const DEFAULT_BRANDING: OrganizationBrandingInfo = {
  organizationName: "DNC Shield",
  subdomain: "default",
  customDomain: "default.com",
  logoUrl: "/dnc-logo.png",
  primaryColor: "#8b5cf6", // Purple
  secondaryColor: "#06b6d4", // Cyan
  faviconUrl: "/dnc-favicon.ico",
  tagline: "Do Not Call Management System",
  description: "Comprehensive DNC management and compliance solution",
};

const BrandingContext = createContext<BrandingContextType>({
  branding: DEFAULT_BRANDING,
  loading: false,
  error: null,
});

export const useBranding = () => useContext(BrandingContext);

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [branding, setBranding] = useState<OrganizationBrandingInfo>(DEFAULT_BRANDING);
  const [loading, setLoading] = useState(false); // Set to false for now
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Commented out API fetching logic
    // const fetchBranding = async () => {
    //   try {
    //     // Get domain from window location
    //     const hostname = window.location.hostname;
    //     
    //     // Extract subdomain or custom domain
    //     let customDomain = hostname;
    //     
    //     // If it's a subdomain like vinuu.onpointsoft.com, extract 'vinuu'
    //     if (hostname.includes('.onpointsoft.com')) {
    //       customDomain = hostname.split('.')[0];
    //     }
    //     
    //     // For localhost, use a default or skip
    //     if (hostname === 'localhost' || hostname === '127.0.0.1') {
    //       customDomain = 'westusa'; // Default for local testing
    //     }

    //     // Commented out API call for now
    //     // const brandingData = await organizationService.getOrganizationByDomain(customDomain);
    //     // console.log("API Response:", brandingData);
    //     
    //     // Use default branding for now
    //     const brandingData = null;
    //     console.log("Using default branding - API call commented out");
    //     
    //     // Validate that brandingData has required properties
    //     if (brandingData && typeof brandingData === 'object') {
    //       // Merge with defaults to ensure all properties exist
    //       const validatedBranding = {
    //         ...DEFAULT_BRANDING,
    //         ...brandingData,
    //       };
    //       setBranding(validatedBranding);
    //       applyBrandingTheme(validatedBranding);
    //     } else {
    //       console.warn("Invalid branding data received, using defaults");
    //       setBranding(DEFAULT_BRANDING);
    //       applyBrandingTheme(DEFAULT_BRANDING);
    //     }
    //     
    //   } catch (err) {
    //     console.error("Error fetching branding:", err);
    //     setError(err instanceof Error ? err.message : "Failed to load branding");
    //     // Use default branding on error
    //     applyBrandingTheme(DEFAULT_BRANDING);
    //   } finally {
    //     setLoading(false);
    //   }
    // };

    // fetchBranding();
    
    // Use default branding directly
    setBranding(DEFAULT_BRANDING);
    applyBrandingTheme(DEFAULT_BRANDING);
  }, []);

  return (
    <BrandingContext.Provider value={{ branding, loading, error }}>
      {children}
    </BrandingContext.Provider>
  );
}

// Apply branding theme dynamically
function applyBrandingTheme(brandingData: OrganizationBrandingInfo) {
  if (!brandingData) {
    console.warn("No branding data provided to applyBrandingTheme");
    return;
  }
  
  // Apply primary color
  if (brandingData.primaryColor) {
    document.documentElement.style.setProperty('--primary-color', brandingData.primaryColor);
    // Also update theme-color meta tag
    let themeColorMeta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement;
    if (!themeColorMeta) {
      themeColorMeta = document.createElement('meta');
      themeColorMeta.name = 'theme-color';
      document.head.appendChild(themeColorMeta);
    }
    themeColorMeta.content = brandingData.primaryColor;
  }
  
  // Apply secondary color
  if (brandingData.secondaryColor) {
    document.documentElement.style.setProperty('--secondary-color', brandingData.secondaryColor);
  }
  
  // Update favicon dynamically
  if (brandingData.faviconUrl) {
    updateFavicon(brandingData.faviconUrl || "https://s3-alpha.figma.com/hub/file/4148725880/cc597ea4-9f31-4ed2-b07b-6e37246f1b89-cover.png");
  }
  
  // Update document title
  if (brandingData.organizationName) {
    document.title = `${brandingData.organizationName} - ${brandingData.tagline || 'DNC Shield'}`;
  }
  
  // Update meta description
  if (brandingData.description) {
    let metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement;
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.name = 'description';
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = brandingData.description;
  }
  
  // Update Open Graph meta tags
  updateOpenGraphTags(brandingData);
  
  // Update Twitter Card meta tags
  updateTwitterCardTags(brandingData);
}

// Update all favicon links
function updateFavicon(faviconUrl: string) {
  // Update or create favicon link
  const faviconTypes = [
    { rel: 'icon', type: 'image/x-icon' },
    { rel: 'shortcut icon', type: 'image/x-icon' },
    { rel: 'apple-touch-icon', type: 'image/png' },
  ];
  
  faviconTypes.forEach(({ rel, type }) => {
    let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link');
      link.rel = rel;
      link.type = type;
      document.head.appendChild(link);
    }
    link.href = faviconUrl;
  });
}

// Update Open Graph meta tags
function updateOpenGraphTags(brandingData: OrganizationBrandingInfo) {
  const ogTags = [
    { property: 'og:title', content: `${brandingData.organizationName} - ${brandingData.tagline}` },
    { property: 'og:description', content: brandingData.description },
    { property: 'og:image', content: brandingData.logoUrl ||"https://s3-alpha.figma.com/hub/file/4148725880/cc597ea4-9f31-4ed2-b07b-6e37246f1b89-cover.png" },
    { property: 'og:site_name', content: brandingData.organizationName },
    { property: 'og:type', content: 'website' },
  ];
  
  ogTags.forEach(({ property, content }) => {
    if (content) {
      let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.appendChild(meta);
      }
      meta.content = content;
    }
  });
}

// Update Twitter Card meta tags
function updateTwitterCardTags(brandingData: OrganizationBrandingInfo) {
  const twitterTags = [
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: `${brandingData.organizationName} - ${brandingData.tagline}` },
    { name: 'twitter:description', content: brandingData.description },
    { name: 'twitter:image', content: brandingData.logoUrl ||"https://s3-alpha.figma.com/hub/file/4148725880/cc597ea4-9f31-4ed2-b07b-6e37246f1b89-cover.png" },
  ];
  
  twitterTags.forEach(({ name, content }) => {
    if (content) {
      let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = name;
        document.head.appendChild(meta);
      }
      meta.content = content;
    }
  });
}
