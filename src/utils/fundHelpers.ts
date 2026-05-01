import { ExpenseCategory } from "../types";

/**
 * Format expense category enum to Albanian label
 */
export function formatTransactionCategory(category: ExpenseCategory): string {
  const categoryMap: Record<ExpenseCategory, string> = {
    MAINTENANCE: "Mirëmbajtje",
    UTILITIES: "Shërbime",
    CLEANING: "Pastrimi",
    SECURITY: "Siguria",
    OTHER: "Të tjera",
  };

  return categoryMap[category] || category;
}

/**
 * Get icon name for expense category
 */
export function getCategoryIcon(category: ExpenseCategory): string {
  const iconMap: Record<ExpenseCategory, string> = {
    MAINTENANCE: "hammer-wrench",
    UTILITIES: "water",
    CLEANING: "broom",
    SECURITY: "shield-check",
    OTHER: "dots-horizontal",
  };

  return iconMap[category] || "dots-horizontal";
}

/**
 * Get color for expense category
 */
export function getCategoryColor(category: ExpenseCategory): string {
  const colorMap: Record<ExpenseCategory, string> = {
    MAINTENANCE: "#3B82F6",
    UTILITIES: "#14B8A6",
    CLEANING: "#A855F7",
    SECURITY: "#F97316",
    OTHER: "#6B7280",
  };

  return colorMap[category] || "#6B7280";
}
