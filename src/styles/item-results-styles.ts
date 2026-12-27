import { Dimensions, StyleSheet } from "react-native";
import { BLUE, FONT_SIZE, MAIZE, MAIZE_SOFT, RADIUS, SPACING, WHITE } from "./theme";

const { width } = Dimensions.get("window");
export const ITEM_RESULTS_COLUMN_COUNT = 2;
const GAP = SPACING.sm;
const ITEM_WIDTH = (width - GAP * (ITEM_RESULTS_COLUMN_COUNT + 1)) / ITEM_RESULTS_COLUMN_COUNT;

export const itemResultsStyles = StyleSheet.create({
  loadingMore: {
    margin: SPACING.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: WHITE,
    marginLeft: 10,
  },
  gridContent: {
    padding: GAP,
    paddingBottom: 100,
  },
  columnWrapper: {
    justifyContent: "flex-start",
    gap: GAP,
    marginBottom: GAP,
  },
  itemCard: {
    width: ITEM_WIDTH,
    aspectRatio: 1,
    backgroundColor: "#FFF",
    borderRadius: RADIUS.md,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  itemImage: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    backgroundColor: MAIZE_SOFT,
    alignItems: "center",
    justifyContent: "center",
  },
  imageContainer: {
    width: "100%",
    height: "100%",
  },
  claimBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: MAIZE,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  claimBadgeText: {
    color: BLUE,
    fontSize: FONT_SIZE.caption,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.lg,
  },
  claimModalCard: {
    backgroundColor: "#FFF",
    borderRadius: RADIUS.xxxl,
    padding: SPACING.xl,
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
  },
  modalItemImage: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: BLUE,
    marginBottom: 12,
    textAlign: "center",
  },
  modalDescription: {
    fontSize: FONT_SIZE.body,
    color: "#4B5563",
    lineHeight: 20,
    textAlign: "center",
    marginBottom: SPACING.xl,
  },
  modalActions: {
    flexDirection: "row",
    gap: SPACING.sm,
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F3F4F6",
  },
  submitButton: {
    backgroundColor: MAIZE,
  },
  cancelButtonText: {
    color: BLUE,
    fontWeight: "700",
    fontSize: FONT_SIZE.bodyLarge,
  },
  submitButtonText: {
    color: BLUE,
    fontWeight: "700",
    fontSize: FONT_SIZE.bodyLarge,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  loadingText: {
    marginTop: 15,
    color: WHITE,
    fontSize: FONT_SIZE.bodyLarge,
    fontWeight: "600",
  },
  errorText: {
    color: WHITE,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: MAIZE,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryText: {
    color: BLUE,
    fontWeight: "700",
  },
  emptyTitle: {
    color: WHITE,
    fontSize: FONT_SIZE.heading,
    fontWeight: "700",
    marginTop: 20,
  },
  emptySubtitle: {
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    marginTop: 10,
    fontSize: FONT_SIZE.body,
    lineHeight: 20,
    marginBottom: 30,
  },
  homeActionButton: {
    backgroundColor: MAIZE,
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  homeActionText: {
    color: BLUE,
    fontSize: FONT_SIZE.bodyLarge,
    fontWeight: "800",
  },
});
