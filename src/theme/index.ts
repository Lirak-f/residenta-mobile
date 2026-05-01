export const colors = {
  primary: "#4a90e2",
  primaryDark: "#357abd",
  background: "#1a1a2e",
  backgroundSecondary: "#16213e",
  textPrimary: "#ffffff",
  textSecondary: "#a0a0a0",
  success: "#4caf50",
  error: "#f44336",
  warning: "#ff9800",
  border: "#2d2d44",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: "bold" as const,
    lineHeight: 40,
  },
  h2: {
    fontSize: 24,
    fontWeight: "bold" as const,
    lineHeight: 32,
  },
  h3: {
    fontSize: 20,
    fontWeight: "600" as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: "normal" as const,
    lineHeight: 24,
  },
  caption: {
    fontSize: 14,
    fontWeight: "normal" as const,
    lineHeight: 20,
  },
  small: {
    fontSize: 12,
    fontWeight: "normal" as const,
    lineHeight: 16,
  },
};
