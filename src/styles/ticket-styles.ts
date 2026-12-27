import { StyleSheet } from "react-native";
import { BLUE, BLUE_MID, FONT_SIZE, MAIZE, MAIZE_SOFT, RADIUS, SPACING, WHITE } from "./theme";

export const ticketStyles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 28,
    paddingBottom: SPACING.xl,
    gap: 14,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: WHITE,
    marginBottom: 4,
  },
  previewCard: {
    backgroundColor: "#fff",
    borderRadius: RADIUS.xxl,
    padding: SPACING.md,
    gap: 6,
    borderLeftWidth: 5,
    borderLeftColor: MAIZE,
  },
  previewTitle: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: BLUE_MID,
    marginBottom: 4,
  },
  previewLine: {
    fontSize: FONT_SIZE.body,
    color: BLUE,
  },
  photoPreview: {
    width: "100%",
    height: 180,
    borderRadius: RADIUS.lg,
    backgroundColor: MAIZE_SOFT,
    marginBottom: 8,
  },
});