/**
 * Format a number as EUR currency
 * @param amount - The amount to format
 * @returns Formatted string like "€1,234.56"
 */
export const formatEUR = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Parse EUR formatted string to number
 * @param value - The formatted string
 * @returns Parsed number
 */
export const parseEUR = (value: string): number => {
  const cleaned = value.replace(/[€,\s]/g, "");
  return parseFloat(cleaned) || 0;
};
