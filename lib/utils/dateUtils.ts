// Centralized date utilities to optimize tree-shaking of date-fns
// Import only the functions we need to reduce bundle size

export { format, formatDistanceToNow } from "date-fns";

// Re-export commonly used formats as constants for consistency
export const DATE_FORMATS = {
  DATE: "MMM d, yyyy",
  DATETIME: "MMM d, yyyy h:mm a",
  TIME: "h:mm a",
  SHORT: "MM/dd/yyyy",
} as const;
