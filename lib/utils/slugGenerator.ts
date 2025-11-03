import { Organization } from "../types/organization";

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
}

export function checkSlugAvailability(
  slug: string,
  organizations: Organization[]
): { available: boolean; suggestions: string[] } {
  const exists = organizations.some((org) => org.slug === slug);

  if (!exists) {
    return { available: true, suggestions: [] };
  }

  // Generate suggestions
  const suggestions = [
    `${slug}-${Math.floor(Math.random() * 1000)}`,
    `${slug}-org`,
    `${slug}-team`,
    `${slug}-${new Date().getFullYear()}`,
  ];

  return { available: false, suggestions };
}
