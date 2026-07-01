import { Organization } from "../types/organization";

export function validateSlug(
  slug: string,
  organizations: Organization[]
): { valid: boolean; error?: string; suggestions?: string[] } {
  // Check format
  const slugRegex = /^[a-z0-9-]+$/;
  if (!slugRegex.test(slug)) {
    return {
      valid: false,
      error: "Slug must contain only lowercase letters, numbers, and hyphens",
    };
  }

  // Check length
  if (slug.length < 3 || slug.length > 50) {
    return {
      valid: false,
      error: "Slug must be between 3 and 50 characters",
    };
  }

  // Check availability
  const exists = organizations.some((org) => org.slug === slug);
  if (exists) {
    const suggestions = [
      `${slug}-${Math.floor(Math.random() * 1000)}`,
      `${slug}-org`,
      `${slug}-team`,
    ];
    return {
      valid: false,
      error: "This slug is already taken",
      suggestions,
    };
  }

  return { valid: true };
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidTenDigitPhone(phone: string): boolean {
  return phone.replace(/\D/g, "").length === 10;
}

export function validateColor(hex: string): boolean {
  const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexRegex.test(hex);
}

export function validateMetaTitle(title: string): {
  valid: boolean;
  optimal: boolean;
  length: number;
  status: 'good' | 'warning' | 'error';
} {
  const length = title.length;
  const valid = length >= 10 && length <= 100;
  const optimal = length >= 50 && length <= 60;

  let status: 'good' | 'warning' | 'error' = 'good';
  if (!valid) status = 'error';
  else if (!optimal) status = 'warning';

  return { valid, optimal, length, status };
}

export function validateMetaDescription(desc: string): {
  valid: boolean;
  optimal: boolean;
  length: number;
  status: 'good' | 'warning' | 'error';
} {
  const length = desc.length;
  const valid = length >= 50 && length <= 300;
  const optimal = length >= 150 && length <= 160;

  let status: 'good' | 'warning' | 'error' = 'good';
  if (!valid) status = 'error';
  else if (!optimal) status = 'warning';

  return { valid, optimal, length, status };
}

export function validateImage(
  file: File,
  maxSize: number,
  allowedTypes: string[]
): { valid: boolean; error?: string } {
  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${allowedTypes.join(", ")}`,
    };
  }

  // Check file size
  if (file.size > maxSize) {
    const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size exceeds ${maxSizeMB}MB limit`,
    };
  }

  return { valid: true };
}

export function validateOrganizationName(name: string): {
  valid: boolean;
  error?: string;
} {
  if (name.length < 3 || name.length > 100) {
    return {
      valid: false,
      error: "Organization name must be between 3 and 100 characters",
    };
  }
  return { valid: true };
}
