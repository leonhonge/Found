import { StyleSheet } from "react-native";
import { lostFormSharedStyles } from "./lost-form-shared-styles";
import { BLUE, BLUE_MID, MAIZE_SOFT, RADIUS } from "./theme";

export const lostStyles = StyleSheet.create({
  ...lostFormSharedStyles,
  photoPreview: {
    marginTop: 10,
    width: "100%",
    height: 220,
    borderRadius: RADIUS.lg,
    backgroundColor: MAIZE_SOFT,
  },
  descriptionPreview: {
    marginTop: 10,
    backgroundColor: MAIZE_SOFT,
    borderRadius: RADIUS.lg,
    minHeight: 112,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: BLUE,
  },
  descriptionModalInput: {
    minHeight: 112,
  },
  modalHint: {
    fontSize: 13,
    color: BLUE_MID,
    textAlign: "center",
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#D7DEE8",
    backgroundColor: "#F4F7FB",
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: BLUE,
  },
  modalActions: {
    gap: 10,
  },
  modalSecondary: {
    backgroundColor: "#F4F7FB",
    borderRadius: RADIUS.lg,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalSave: {
    backgroundColor: BLUE,
    borderRadius: RADIUS.lg,
    paddingVertical: 12,
    alignItems: "center",
  },
  iosPickerWrap: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  iosPickerDone: {
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  iosPickerDoneText: {
    fontSize: 16,
    fontWeight: "700",
    color: BLUE,
  },
});