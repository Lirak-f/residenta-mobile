/**
 * Date formatting utilities for the residenta mobile app
 * Provides lightweight date formatting without external dependencies
 *
 * Available functions:
 * - formatDateAlbanian(date): "14 Dhjetor 2025"
 * - formatDateShort(date): "14.12.2025"
 * - formatRelativeTime(date): "Sot", "Dje", "3 ditë më parë"
 * - formatDateTime(date): "14 Dhjetor 2025, 15:30"
 * - formatTime(date): "15:30"
 * - formatSmartDate(date): Combines relative and absolute (e.g., "Sot, 15:30" or "14 Dhjetor 2025")
 * - getDayOfWeek(date): "E Hënë", "E Martë", etc.
 * - isToday(date): boolean
 * - isYesterday(date): boolean
 *
 * Usage:
 * import { formatDateAlbanian, formatRelativeTime } from '@/utils/dateHelpers';
 *
 * formatDateAlbanian("2025-12-14T10:30:00Z") // "14 Dhjetor 2025"
 * formatRelativeTime("2025-12-14T10:30:00Z") // "Sot" or "3 ditë më parë"
 */

/**
 * Format date to Albanian locale (e.g., "14 Dhjetor 2025")
 */
export const formatDateAlbanian = (dateString: string): string => {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();

  const albanianMonths = [
    "Janar",
    "Shkurt",
    "Mars",
    "Prill",
    "Maj",
    "Qershor",
    "Korrik",
    "Gusht",
    "Shtator",
    "Tetor",
    "Nëntor",
    "Dhjetor",
  ];

  return `${day} ${albanianMonths[month]} ${year}`;
};

/**
 * Format date to short Albanian format (e.g., "14.12.2025")
 */
export const formatDateShort = (dateString: string): string => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}.${month}.${year}`;
};

/**
 * Format date to relative time (e.g., "Sot", "Dje", "3 ditë më parë")
 */
export const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return "Sot";
  } else if (diffDays === 1) {
    return "Dje";
  } else if (diffDays < 7) {
    return `${diffDays} ditë më parë`;
  } else if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return weeks === 1 ? "1 javë më parë" : `${weeks} javë më parë`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return months === 1 ? "1 muaj më parë" : `${months} muaj më parë`;
  } else {
    const years = Math.floor(diffDays / 365);
    return years === 1 ? "1 vit më parë" : `${years} vjet më parë`;
  }
};

/**
 * Format date with time (e.g., "14 Dhjetor 2025, 15:30")
 */
export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  const dateFormatted = formatDateAlbanian(dateString);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${dateFormatted}, ${hours}:${minutes}`;
};

/**
 * Format time only (e.g., "15:30")
 */
export const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
};

/**
 * Get day of week in Albanian (e.g., "E Hënë")
 */
export const getDayOfWeek = (dateString: string): string => {
  const date = new Date(dateString);
  const dayIndex = date.getDay();

  const albanianDays = [
    "E Diel",
    "E Hënë",
    "E Martë",
    "E Mërkurë",
    "E Enjte",
    "E Premte",
    "E Shtunë",
  ];

  return albanianDays[dayIndex];
};

/**
 * Check if date is today
 */
export const isToday = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

/**
 * Check if date is yesterday
 */
export const isYesterday = (dateString: string): boolean => {
  const date = new Date(dateString);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  return (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  );
};

/**
 * Format date for display in lists (combines relative and absolute)
 * e.g., "Sot, 15:30" or "14 Dhjetor 2025"
 */
export const formatSmartDate = (dateString: string): string => {
  if (isToday(dateString)) {
    return `Sot, ${formatTime(dateString)}`;
  } else if (isYesterday(dateString)) {
    return `Dje, ${formatTime(dateString)}`;
  } else {
    const diffMs = new Date().getTime() - new Date(dateString).getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 7) {
      return `${getDayOfWeek(dateString)}, ${formatTime(dateString)}`;
    } else {
      return formatDateAlbanian(dateString);
    }
  }
};
