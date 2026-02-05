/**
 * Phone number normalization utilities for consistent searching
 */

/**
 * Normalizes a phone number by removing all non-digit characters
 * This allows format-agnostic searching
 * 
 * @param phone - Phone number in any format
 * @returns Normalized phone number containing only digits
 */
export function normalizePhoneNumber(phone: string): string {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}

/**
 * Checks if a search query appears to be a phone number
 * 
 * @param query - Search query string
 * @returns True if the query looks like a phone number
 */
export function isPhoneNumberSearch(query: string): boolean {
  if (!query) return false;
  const normalized = normalizePhoneNumber(query);
  // Consider it a phone number if it has 10+ digits after normalization
  return normalized.length >= 10;
}

/**
 * Compares two phone numbers for equality after normalization
 * 
 * @param phone1 - First phone number
 * @param phone2 - Second phone number
 * @returns True if the phone numbers match after normalization
 */
export function phoneNumbersMatch(phone1: string, phone2: string): boolean {
  const normalized1 = normalizePhoneNumber(phone1);
  const normalized2 = normalizePhoneNumber(phone2);
  return normalized1 === normalized2;
}

/**
 * Formats a normalized phone number to the standard XXX-XXX-XXXX format
 * 
 * @param phone - Phone number (can be in any format)
 * @returns Formatted phone number or original if invalid
 */
export function formatPhoneNumber(phone: string): string {
  const normalized = normalizePhoneNumber(phone);
  
  // Only format if we have exactly 10 digits (US number)
  if (normalized.length === 10) {
    return `${normalized.slice(0, 3)}-${normalized.slice(3, 6)}-${normalized.slice(6)}`;
  }
  
  // Return original if it doesn't match expected format
  return phone;
}

/**
 * Enhanced search function that handles phone number normalization
 * 
 * @param searchQuery - The search query from user input
 * @param searchText - The text to search against (e.g., phone number from database)
 * @returns True if there's a match considering phone number normalization
 */
export function enhancedPhoneSearch(searchQuery: string, searchText: string): boolean {
  if (!searchQuery || !searchText) return false;
  
  const normalizedQuery = normalizePhoneNumber(searchQuery);
  const normalizedText = normalizePhoneNumber(searchText);
  
  // If the query looks like a phone number, do digit-only comparison
  if (isPhoneNumberSearch(searchQuery)) {
    return normalizedQuery.includes(normalizedText) || normalizedText.includes(normalizedQuery);
  }
  
  // Otherwise, do case-insensitive text search
  return searchText.toLowerCase().includes(searchQuery.toLowerCase());
}
