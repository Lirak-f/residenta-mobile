/**
 * Get empty state message based on user role
 */
export const getEmptyStateMessage = (
  userRole: "RESIDENT" | "ADMIN" | "SUPER_ADMIN",
): string => {
  if (userRole === "RESIDENT") {
    return "Nuk ka njoftimet ende";
  }
  return "Nuk ka njoftimet ende. Prek + për të krijuar një njoftim";
};

/**
 * Truncate content for preview display
 */
export const truncateContent = (
  content: string,
  maxLength: number = 100,
): string => {
  if (content.length <= maxLength) {
    return content;
  }
  return content.substring(0, maxLength) + "...";
};
