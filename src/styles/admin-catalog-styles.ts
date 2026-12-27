import { Dimensions, StyleSheet } from "react-native";
import {
  BLUE,
  BLUE_MID,
  FONT_SIZE,
  MAIZE,
  MAIZE_SOFT,
  RADIUS,
  SPACING,
  WHITE,
} from "./theme";

const { width } = Dimensions.get("window");
export const ADMIN_CATALOG_COLUMN_COUNT = 2;
const GAP = SPACING.sm;
const ITEM_WIDTH = (width - GAP * (ADMIN_CATALOG_COLUMN_COUNT + 1)) / ADMIN_CATALOG_COLUMN_COUNT;

export const adminCatalogStyles = StyleSheet.create({
  loadingMore: {
    margin: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: FONT_SIZE.title,
    fontWeight: "800",
    color: WHITE,
    marginLeft: 10,
  },
  filterBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: SPACING.xs,
    backgroundColor: "rgba(0,0,0,0.1)",
  },
  filterButton: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: RADIUS.sm,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  filterLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.5)",
    textTransform: "uppercase",
    fontWeight: "700",
    marginBottom: 2,
  },
  filterValue: {
    fontSize: FONT_SIZE.caption,
    color: WHITE,
    fontWeight: "600",
    marginBottom: 2,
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
    backgroundColor: WHITE,
    borderRadius: RADIUS.md,
    overflow: "hidden",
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
  itemOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,39,76,0.7)",
    padding: 6,
  },
  itemCategory: {
    color: WHITE,
    fontSize: 11,
    fontWeight: "700",
  },
  itemDate: {
    color: MAIZE,
    fontSize: 10,
    fontWeight: "600",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 100,
  },
  emptyText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 16,
    textAlign: "center",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: WHITE,
    width: "85%",
    borderRadius: RADIUS.xxl,
    padding: 20,
    maxHeight: "85%",
  },
  editModalContent: {
    height: "90%",
  },
  editModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  closeButton: {
    padding: 4,
  },
  editForm: {
    flex: 1,
  },
  editImagePreview: {
    width: "100%",
    height: 200,
    borderRadius: RADIUS.md,
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: FONT_SIZE.caption,
    fontWeight: "700",
    color: BLUE_MID,
    textTransform: "uppercase",
    marginBottom: 6,
    marginTop: 12,
  },
  textInput: {
    backgroundColor: "#F5F5F5",
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    fontSize: 15,
    color: BLUE,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  dropdownTrigger: {
    backgroundColor: "#F5F5F5",
    borderRadius: RADIUS.sm,
    padding: SPACING.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
  },
  dropdownTriggerText: {
    fontSize: 15,
    color: BLUE,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  categoryPicker: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    marginBottom: 5,
  },
  catChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: 15,
    backgroundColor: "#EEE",
    borderWidth: 1,
    borderColor: "#DDD",
  },
  catChipSelected: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },
  catChipText: {
    fontSize: FONT_SIZE.caption,
    color: BLUE_MID,
  },
  catChipTextSelected: {
    color: WHITE,
    fontWeight: "600",
  },
  statusRow: {
    flexDirection: "row",
    gap: SPACING.xs,
    marginBottom: 15,
  },
  statusChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    backgroundColor: "#EEE",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
  },
  statusChipSelected: {
    backgroundColor: MAIZE,
    borderColor: MAIZE,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: "700",
    color: BLUE_MID,
  },
  statusChipTextSelected: {
    color: BLUE,
  },
  infoRow: {
    flexDirection: "row",
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#EEE",
    justifyContent: "space-between",
  },
  infoLabel: {
    fontSize: FONT_SIZE.caption,
    color: "rgba(0,0,0,0.4)",
  },
  infoValue: {
    fontSize: FONT_SIZE.caption,
    color: BLUE_MID,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: MAIZE,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  saveButtonText: {
    fontSize: FONT_SIZE.bodyLarge,
    fontWeight: "800",
    color: BLUE,
  },
  modalTitle: {
    fontSize: FONT_SIZE.subtitle,
    fontWeight: "800",
    color: BLUE,
    marginBottom: 15,
    textAlign: "center",
  },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  modalOptionText: {
    fontSize: FONT_SIZE.bodyLarge,
    color: BLUE_MID,
    textAlign: "center",
  },
  selectedOptionText: {
    color: MAIZE,
    fontWeight: "700",
  },
});
