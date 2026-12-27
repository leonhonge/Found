import { BLUE, FONT_SIZE, MAIZE, RADIUS, SPACING, WHITE } from "@/styles/theme";
import { StyleSheet } from "react-native";

export const authStyles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BLUE },
  container: { flex: 1, justifyContent: "center", paddingHorizontal: 28, gap: SPACING.xl },
  hero: { gap: SPACING.sm },
  kicker: {
    color: MAIZE,
    fontSize: FONT_SIZE.body,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: { color: WHITE, fontSize: 36, fontWeight: "900", lineHeight: 42 },
  subtitle: { color: "#C5D4E8", fontSize: 17, lineHeight: 25 },
  button: {
    alignItems: "center",
    backgroundColor: MAIZE,
    borderRadius: 18,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 18,
  },
  buttonPressed: { opacity: 0.85 },
  buttonText: { color: BLUE, fontSize: 17, fontWeight: "800" },
  secondaryButton: {
    alignItems: "center",
    borderColor: "rgba(255, 255, 255, 0.35)",
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: 16,
  },
  secondaryButtonText: { color: WHITE, fontSize: FONT_SIZE.bodyLarge, fontWeight: "700" },
  actions: { gap: SPACING.sm },
  error: {
    color: "#FFD4D4",
    fontSize: 15,
    lineHeight: 22,
  },
  errorBox: {
    backgroundColor: "rgba(150, 20, 20, 0.25)",
    borderColor: "rgba(255, 180, 180, 0.4)",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: 14,
  },
  loading: { alignItems: "center", justifyContent: "center", flex: 1 },
});
