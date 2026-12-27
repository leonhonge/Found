import { StyleSheet } from "react-native";
import { lostFormSharedStyles } from "./lost-form-shared-styles";
import {
  BLUE,
  BLUE_MID,
  FONT_SIZE,
  MAIZE,
  MAIZE_SOFT,
  RADIUS,
} from "./theme";

export const lostStyles = StyleSheet.create({
  ...lostFormSharedStyles,
  fieldHint: {
    fontSize: FONT_SIZE.caption,
    color: "#68788D",
    marginTop: 2,
  },
  chevronFallback: {
    color: MAIZE,
    fontSize: 22,
    fontWeight: "700",
  },
  textInput: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#D7DEE8",
    backgroundColor: "#F4F7FB",
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: BLUE,
  },
  descriptionInput: {
    minHeight: 112,
  },
  calendarModalCard: {
    backgroundColor: "#fff",
    borderRadius: RADIUS.xxl,
    padding: 18,
    gap: 12,
    borderTopWidth: 4,
    borderTopColor: MAIZE,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: BLUE,
    textAlign: "center",
    marginBottom: 4,
  },
  modalHint: {
    fontSize: 13,
    color: BLUE_MID,
    textAlign: "center",
    lineHeight: 19,
  },
  modalSecondary: {
    backgroundColor: "#F4F7FB",
    borderRadius: RADIUS.lg,
    paddingVertical: 12,
    alignItems: "center",
    flex: 1,
  },
  modalSave: {
    backgroundColor: BLUE,
    borderRadius: RADIUS.lg,
    paddingVertical: 12,
    alignItems: "center",
    flex: 1,
  },
  calendarMonthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  calendarNavButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: "#F4F7FB",
  },
  calendarNavButtonDisabled: {
    opacity: 0.35,
  },
  calendarNavText: {
    color: BLUE,
    fontSize: 28,
    lineHeight: 30,
  },
  calendarNavTextDisabled: {
    color: "#8A96A8",
  },
  calendarMonthTitle: {
    color: BLUE,
    fontSize: 17,
    fontWeight: "700",
  },
  calendarWeekdayRow: {
    flexDirection: "row",
  },
  calendarWeekday: {
    color: BLUE_MID,
    fontSize: 12,
    fontWeight: "700",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  calendarCell: {
    width: "14.2857%",
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarDayButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarDayInRange: {
    backgroundColor: MAIZE_SOFT,
  },
  calendarDaySelected: {
    backgroundColor: BLUE,
  },
  calendarDayDisabled: {
    opacity: 0.35,
  },
  calendarDayText: {
    color: BLUE,
    fontSize: 14,
    fontWeight: "600",
  },
  calendarDayTextSelected: {
    color: MAIZE,
  },
  calendarDayTextDisabled: {
    color: "#8A96A8",
  },
  calendarSelectionSummary: {
    backgroundColor: MAIZE_SOFT,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 4,
  },
  calendarSelectionText: {
    color: BLUE,
    fontSize: 13,
    fontWeight: "600",
  },
  calendarActions: {
    flexDirection: "row",
    gap: 10,
  },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MAIZE,
  },
  mapButtonSet: { backgroundColor: MAIZE },
  mapButtonText: { color: MAIZE, fontWeight: "600", flexShrink: 1 },
});
