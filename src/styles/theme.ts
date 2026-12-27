import { Platform } from "react-native";

export const MAIZE = "#FFCB05";
export const MAIZE_SOFT = "#FFF6CC";
export const BLUE = "#00274C";
export const BLUE_MID = "#1A3E66";
export const WHITE = "#FFFFFF";

export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 40,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 16,
  xxl: 20,
  xxxl: 24,
} as const;

export const FONT_SIZE = {
  caption: 12,
  body: 14,
  bodyLarge: 16,
  subtitle: 18,
  heading: 20,
  title: 24,
} as const;

export const FIELD_SHADOW =
  Platform.OS === "ios"
    ? {
        shadowColor: "#001428",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.22,
        shadowRadius: 18,
      }
    : Platform.OS === "android"
      ? { elevation: 6 }
      : { boxShadow: "0 12px 32px rgba(0, 20, 40, 0.28)" };
