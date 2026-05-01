import { AnnouncementType } from "../types";

/**
 * Announcement type configuration with Albanian labels and icons
 */
export const ANNOUNCEMENT_TYPE_CONFIG: Record<
  AnnouncementType,
  {
    label: string;
    icon: string;
    color: string;
  }
> = {
  GENERAL: {
    label: "Të Përgjithshme",
    icon: "information",
    color: "#137fec",
  },
  MAINTENANCE: {
    label: "Mirëmbajtje",
    icon: "hammer-wrench",
    color: "#FF9500",
  },
  MEETING: {
    label: "Mbledhje",
    icon: "calendar-clock",
    color: "#34C759",
  },
  PAYMENT: {
    label: "Pagesë",
    icon: "currency-usd",
    color: "#5856D6",
  },
  EMERGENCY: {
    label: "Emergjencë",
    icon: "alert",
    color: "#FF3B30",
  },
  EVENT: {
    label: "Ngjarje",
    icon: "party-popper",
    color: "#FF2D55",
  },
  CLEANING: {
    label: "Pastrimi",
    icon: "broom",
    color: "#32ADE6",
  },
  SECURITY: {
    label: "Siguria",
    icon: "shield-check",
    color: "#AF52DE",
  },
  UTILITIES: {
    label: "Shërbime",
    icon: "water-pump",
    color: "#00C7BE",
  },
  PARKING: {
    label: "Parkimi",
    icon: "car",
    color: "#8E8E93",
  },
};

/**
 * Get label for announcement type
 */
export const getAnnouncementTypeLabel = (type: AnnouncementType): string => {
  return ANNOUNCEMENT_TYPE_CONFIG[type]?.label || type;
};

/**
 * Get icon for announcement type
 */
export const getAnnouncementTypeIcon = (type: AnnouncementType): string => {
  return ANNOUNCEMENT_TYPE_CONFIG[type]?.icon || "information";
};

/**
 * Get color for announcement type
 */
export const getAnnouncementTypeColor = (type: AnnouncementType): string => {
  return ANNOUNCEMENT_TYPE_CONFIG[type]?.color || "#137fec";
};

/**
 * Get all announcement types as options for picker
 */
export const getAnnouncementTypeOptions = (): Array<{
  value: AnnouncementType;
  label: string;
}> => {
  return Object.entries(ANNOUNCEMENT_TYPE_CONFIG).map(([value, config]) => ({
    value: value as AnnouncementType,
    label: config.label,
  }));
};
