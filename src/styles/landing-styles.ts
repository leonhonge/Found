import { BLUE, MAIZE } from "@/styles/theme";
import { StyleSheet } from "react-native";

export const landingStyles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BLUE },
  container: { flex: 1, justifyContent: "center", paddingHorizontal: 28, gap: 40 },
  actions: { gap: 16 },
  hero: { gap: 12 },
  kicker: {
    fontSize: 14, fontWeight: "700", letterSpacing: 1.5,
    textTransform: "uppercase", color: MAIZE,
  },
  title: { fontSize: 44, fontWeight: "900", color: "#fff", lineHeight: 50 },
  subtitle: { fontSize: 18, lineHeight: 26, color: "#C5D4E8", maxWidth: 340 },
  button: {
    backgroundColor: MAIZE, paddingVertical: 20, paddingHorizontal: 28,
    borderRadius: 22, alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonPressed: { opacity: 0.88, transform: [{ scale: 0.98 }] },
  buttonText: { color: BLUE, fontSize: 20, fontWeight: "800" },
  secondaryButton: {
    backgroundColor: MAIZE, paddingVertical: 20, paddingHorizontal: 28,
    borderRadius: 22, alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  secondaryButtonText: { color: BLUE, fontSize: 20, fontWeight: "800" },
  prompt: { color: "#FFFFFF", fontSize: 18, fontWeight: "600", marginBottom: 8 },
  accentBar: {
    width: 60,
    height: 6,
    borderRadius: 3,
    backgroundColor: MAIZE,
    marginBottom: 12,
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 24,
    padding: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
  },
  cardSubtitle: {
    fontSize: 15,
    color: "#C5D4E8",
    lineHeight: 20,
  },
});