import { IssueStatus } from "../types";

// Albanian translations for issue statuses
export const issueStatusMap: Record<IssueStatus, string> = {
  NEW: "Hapur",
  ACCEPTED: "Pranuar",
  IN_PROGRESS: "Në Procesin",
  RESOLVED: "Zgjidhur",
  REJECTED: "Refuzuar",
  AWAITING_FUNDING: "Në Pritje të Financimit",
};

// Color mapping for issue statuses
export const issueStatusColors: Record<IssueStatus, string> = {
  NEW: "#FF9500", // Orange
  ACCEPTED: "#007AFF", // Blue
  IN_PROGRESS: "#007AFF", // Blue
  RESOLVED: "#34C759", // Green
  REJECTED: "#FF3B30", // Red
  AWAITING_FUNDING: "#FFD700", // Gold
};

// Reverse mapping: Albanian to English (for filtering)
export const albanianToStatusMap: Record<string, IssueStatus | "ALL"> = {
  "Të Gjitha": "ALL",
  Hapur: "NEW",
  Pranuar: "ACCEPTED",
  "Në Procesin": "IN_PROGRESS",
  Zgjidhur: "RESOLVED",
  Refuzuar: "REJECTED",
};

// Get status color with optional opacity
export const getStatusColor = (
  status: IssueStatus,
  opacity: number = 1,
): string => {
  const baseColor = issueStatusColors[status];
  if (opacity === 1) return baseColor;

  // Convert hex to rgba for opacity
  const r = parseInt(baseColor.slice(1, 3), 16);
  const g = parseInt(baseColor.slice(3, 5), 16);
  const b = parseInt(baseColor.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

// Valid status transitions for admins
export const validStatusTransitions: Record<IssueStatus, IssueStatus[]> = {
  NEW: ["IN_PROGRESS", "REJECTED"],
  ACCEPTED: ["IN_PROGRESS", "REJECTED"],
  IN_PROGRESS: ["RESOLVED", "REJECTED"],
  RESOLVED: [], // Cannot transition from RESOLVED
  REJECTED: [], // Cannot transition from REJECTED
  AWAITING_FUNDING: ["IN_PROGRESS", "REJECTED"],
};

// Check if a status transition is valid
export const isValidTransition = (
  currentStatus: IssueStatus,
  newStatus: IssueStatus,
): boolean => {
  return validStatusTransitions[currentStatus].includes(newStatus);
};

// Get available next statuses for admin picker
export const getAvailableStatuses = (
  currentStatus: IssueStatus,
): IssueStatus[] => {
  return validStatusTransitions[currentStatus];
};
