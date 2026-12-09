import { Image } from "expo-image";
import { Stack, useRouter, type Href } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Dimensions, FlatList, Modal, Pressable, ScrollView as RNScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { getBuildings, type Building } from "@/lib/campus/buildings";
import { fetchCatalogPaged, getCatalogImageUrl, updateCatalogItem } from "@/lib/campus/catalog-service";
import { ITEM_CATEGORIES } from "@/lib/constants/item-categories";
import type { CatalogItem } from "@/lib/types/database";
import { BLUE, BLUE_MID, MAIZE, MAIZE_SOFT } from "@/styles/theme";

const { width } = Dimensions.get("window");
const COLUMN_COUNT = 2;
const GAP = 12;
const ITEM_WIDTH = (width - (GAP * (COLUMN_COUNT + 1))) / COLUMN_COUNT;

const TIME_FILTERS = [
  { label: "All Time", value: null },
  { label: "Past 24 Hours", value: 1 },
  { label: "Past 7 Days", value: 7 },
  { label: "Past 30 Days", value: 30 },
];

const STATUS_FILTERS = [
  { label: "All Status", value: null },
  { label: "Unclaimed", value: "unclaimed" },
  { label: "Claimed", value: "claimed" },
  { label: "Archived", value: "archived" },
];

export default function AdminCatalogScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // State for items and pagination
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // State for filters
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [selectedTime, setSelectedTime] = useState(TIME_FILTERS[0]);
  const [selectedStatus, setSelectedStatus] = useState(STATUS_FILTERS[0]);

  // UI state for modals
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [buildingModalVisible, setBuildingModalVisible] = useState(false);
  const [timeModalVisible, setTimeModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [isPickingBuildingForEdit, setIsPickingBuildingForEdit] = useState(false);

  // Edit state
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [editCategory, setEditCategory] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editBuildingId, setEditBuildingId] = useState<number>(0);
  const [editStatus, setEditStatus] = useState<'unclaimed' | 'claimed' | 'archived'>('unclaimed');
  const [isUpdating, setIsUpdating] = useState(false);
  const [editBuildingModalVisible, setEditBuildingModalVisible] = useState(false);

  const loadBuildings = async () => {
    try {
      const data = await getBuildings();
      setBuildings(data);
    } catch (err) {
      console.error("Found: Error loading buildings:", err);
    }
  };

  const getStartDate = (days: number | null) => {
    if (!days) return undefined;
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString();
  };

  const loadItems = useCallback(async (reset = false) => {
    if (reset) {
      setLoading(true);
      setPage(0);
      setHasMore(true);
    } else {
      if (!hasMore || loadingMore) return;
      setLoadingMore(true);
    }

    try {
      const currentPage = reset ? 0 : page;
      const data = await fetchCatalogPaged({
        page: currentPage,
        limit: 20,
        category: selectedCategory,
        buildingId: selectedBuilding?.id,
        dateFrom: getStartDate(selectedTime.value),
        status: selectedStatus.value as any,
      });

      if (reset) {
        setItems(data);
      } else {
        setItems(prev => [...prev, ...data]);
      }

      setHasMore(data.length === 20);
      setPage(prev => prev + 1);
    } catch (err) {
      console.error("Found: Error loading catalog:", err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [page, hasMore, loadingMore, selectedCategory, selectedBuilding, selectedTime, selectedStatus]);

  useEffect(() => {
    loadBuildings();
  }, []);

  useEffect(() => {
    loadItems(true);
  }, [selectedCategory, selectedBuilding, selectedTime, selectedStatus]);

  const handleEditItem = (item: CatalogItem) => {
    setSelectedItem(item);
    setEditCategory(item.category);
    setEditDescription(item.description);
    setEditBuildingId(item.building_id);
    setEditStatus(item.status);
    setIsPickingBuildingForEdit(false);
    setEditModalVisible(true);
  };

  const handleUpdateItem = async () => {
    if (!selectedItem) return;

    setIsUpdating(true);
    try {
      const updated = await updateCatalogItem(selectedItem.id, {
        category: editCategory,
        description: editDescription,
        building_id: editBuildingId,
        status: editStatus,
      });

      setItems(prev => prev.map(item => item.id === updated.id ? { ...item, ...updated } : item));
      setEditModalVisible(false);
      Alert.alert("Success", "Item updated successfully.");
    } catch (err) {
      console.error("Found: Error updating item:", err);
      Alert.alert("Error", "Failed to update item.");
    } finally {
      setIsUpdating(false);
    }
  };

  const renderItem = ({ item }: { item: CatalogItem }) => {
    const imageUrl = getCatalogImageUrl(item.image_path);
    return (
      <Pressable style={styles.itemCard} onPress={() => handleEditItem(item)}>
        {imageUrl ? (
          <Image 
            source={{ uri: imageUrl }} 
            style={styles.itemImage}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.itemImage, styles.placeholderImage]}>
            <SymbolView name="photo" tintColor={BLUE_MID} size={32} />
          </View>
        )}
        <View style={styles.itemOverlay}>
          <Text style={styles.itemCategory} numberOfLines={1}>
            {item.location_detail || item.front_desk_buildings?.name || "No location"}
          </Text>
          <Text style={styles.itemDate} numberOfLines={1}>
            {new Date(item.found_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </Text>
        </View>
      </Pressable>
    );
  };

  const FilterButton = ({ label, value, onPress }: { label: string, value: string, onPress: () => void }) => (
    <Pressable style={styles.filterButton} onPress={onPress}>
      <Text style={styles.filterLabel}>{label}</Text>
      <Text style={styles.filterValue} numberOfLines={1}>{value}</Text>
      <SymbolView name="chevron.down" size={12} tintColor={MAIZE} />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={[]}>
      <Stack.Screen options={{ headerShown: false, title: "Catalog" }} />
      
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <SymbolView name="chevron.left" tintColor="#FFF" size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>Inventory Catalog</Text>
      </View>

      <View style={styles.filterBar}>
        <FilterButton 
          label="Category" 
          value={selectedCategory} 
          onPress={() => setCategoryModalVisible(true)} 
        />
        <FilterButton 
          label="Location" 
          value={selectedBuilding?.name || "All Buildings"} 
          onPress={() => setBuildingModalVisible(true)} 
        />
        <FilterButton 
          label="Status" 
          value={selectedStatus.label} 
          onPress={() => setStatusModalVisible(true)} 
        />
        <FilterButton 
          label="Time" 
          value={selectedTime.label} 
          onPress={() => setTimeModalVisible(true)} 
        />
      </View>

      {loading && page === 0 ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={MAIZE} />
        </View>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={COLUMN_COUNT}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.columnWrapper}
          onEndReached={() => loadItems()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={MAIZE} style={{ margin: 20 }} /> : <View />}
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>No items found matching these filters.</Text>
            </View>
          }
        />
      )}

      {/* Category Modal */}
      <Modal visible={categoryModalVisible} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setCategoryModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Category</Text>
            {["All", ...ITEM_CATEGORIES].map((cat) => (
              <Pressable 
                key={cat} 
                style={styles.modalOption} 
                onPress={() => { setSelectedCategory(cat); setCategoryModalVisible(false); }}
              >
                <Text style={[styles.modalOptionText, selectedCategory === cat && styles.selectedOptionText]}>{cat}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Building Modal */}
      <Modal visible={buildingModalVisible} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setBuildingModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Building</Text>
            <FlatList
              data={[{ id: 0, name: "All Buildings" } as any, ...buildings]}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <Pressable 
                  style={styles.modalOption} 
                  onPress={() => { setSelectedBuilding(item.id === 0 ? null : item); setBuildingModalVisible(false); }}
                >
                  <Text style={[styles.modalOptionText, (selectedBuilding?.id === item.id || (!selectedBuilding && item.id === 0)) && styles.selectedOptionText]}>
                    {item.name}
                  </Text>
                </Pressable>
              )}
              style={{ maxHeight: 400 }}
            />
          </View>
        </Pressable>
      </Modal>

      {/* Time Modal */}
      <Modal visible={timeModalVisible} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setTimeModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Timeframe</Text>
            {TIME_FILTERS.map((filter) => (
              <Pressable 
                key={filter.label} 
                style={styles.modalOption} 
                onPress={() => { setSelectedTime(filter); setTimeModalVisible(false); }}
              >
                <Text style={[styles.modalOptionText, selectedTime.label === filter.label && styles.selectedOptionText]}>{filter.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Status Modal */}
      <Modal visible={statusModalVisible} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setStatusModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Status</Text>
            {STATUS_FILTERS.map((filter) => (
              <Pressable 
                key={filter.label} 
                style={styles.modalOption} 
                onPress={() => { setSelectedStatus(filter); setStatusModalVisible(false); }}
              >
                <Text style={[styles.modalOptionText, selectedStatus.label === filter.label && styles.selectedOptionText]}>{filter.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Edit Item Modal */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, styles.editModalContent]}>
            <View style={styles.editModalHeader}>
              <Text style={styles.modalTitle}>
                {isPickingBuildingForEdit ? "Select Building" : "Edit Item Details"}
              </Text>
              <Pressable 
                onPress={() => isPickingBuildingForEdit ? setIsPickingBuildingForEdit(false) : setEditModalVisible(false)} 
                style={styles.closeButton}
              >
                <SymbolView 
                  name={isPickingBuildingForEdit ? "chevron.left.circle.fill" : "xmark.circle.fill"} 
                  size={24} 
                  tintColor={BLUE_MID} 
                />
              </Pressable>
            </View>

            {isPickingBuildingForEdit ? (
              <FlatList
                data={buildings}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                  <Pressable 
                    style={styles.modalOption} 
                    onPress={() => { setEditBuildingId(item.id); setIsPickingBuildingForEdit(false); }}
                  >
                    <Text style={[styles.modalOptionText, editBuildingId === item.id && styles.selectedOptionText]}>
                      {item.name}
                    </Text>
                  </Pressable>
                )}
                style={{ maxHeight: 500 }}
              />
            ) : (
              <>
                <RNScrollView style={styles.editForm} showsVerticalScrollIndicator={false}>
                  {selectedItem?.image_path && (
                    <Image 
                      source={{ uri: getCatalogImageUrl(selectedItem.image_path) || undefined }} 
                      style={styles.editImagePreview}
                      contentFit="cover"
                    />
                  )}
                  
                  <Text style={styles.inputLabel}>Category</Text>
                  <View style={styles.categoryPicker}>
                    {ITEM_CATEGORIES.map(cat => (
                      <Pressable 
                        key={cat} 
                        style={[styles.catChip, editCategory === cat && styles.catChipSelected]}
                        onPress={() => setEditCategory(cat)}
                      >
                        <Text style={[styles.catChipText, editCategory === cat && styles.catChipTextSelected]}>{cat}</Text>
                      </Pressable>
                    ))}
                  </View>

                  <Text style={styles.inputLabel}>Building</Text>
                  <Pressable 
                    style={styles.dropdownTrigger} 
                    onPress={() => setIsPickingBuildingForEdit(true)}
                  >
                    <Text style={styles.dropdownTriggerText}>
                      {buildings.find(b => b.id === editBuildingId)?.name || "Select Building..."}
                    </Text>
                    <SymbolView name="chevron.down" size={14} tintColor={BLUE_MID} />
                  </Pressable>

                  <Text style={styles.inputLabel}>Item Description</Text>
                  <TextInput 
                    style={[styles.textInput, styles.textArea]}
                    value={editDescription}
                    onChangeText={setEditDescription}
                    multiline
                    numberOfLines={4}
                    placeholder="Detailed description..."
                  />

                  <Text style={styles.inputLabel}>Status</Text>
                  <View style={styles.statusRow}>
                    {[
                      { label: "UNCLAIMED", value: "unclaimed" },
                      { label: "CLAIMED", value: "claimed" },
                      { label: "ARCHIVED", value: "archived" }
                    ].map(s => (
                      <Pressable 
                        key={s.label} 
                        style={[styles.statusChip, editStatus === s.value && styles.statusChipSelected]}
                        onPress={() => setEditStatus(s.value as any)}
                      >
                        <Text style={[styles.statusChipText, editStatus === s.value && styles.statusChipTextSelected]}>
                          {s.label}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                  
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Found At:</Text>
                    <Text style={styles.infoValue}>
                      {selectedItem ? new Date(selectedItem.found_at).toLocaleString() : ""}
                    </Text>
                  </View>
                </RNScrollView>

                <Pressable 
                  style={[styles.saveButton, isUpdating && { opacity: 0.7 }]} 
                  onPress={handleUpdateItem}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <ActivityIndicator color={BLUE} />
                  ) : (
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Edit Building Selection Modal */}
      <Modal visible={editBuildingModalVisible} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setEditBuildingModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Building</Text>
            <FlatList
              data={buildings}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <Pressable 
                  style={styles.modalOption} 
                  onPress={() => { setEditBuildingId(item.id); setEditBuildingModalVisible(false); }}
                >
                  <Text style={[styles.modalOptionText, editBuildingId === item.id && styles.selectedOptionText]}>
                    {item.name}
                  </Text>
                </Pressable>
              )}
              style={{ maxHeight: 400 }}
            />
          </View>
        </Pressable>
      </Modal>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Home"
          style={styles.homeButton}
          onPress={() => router.replace("/admin" as Href)}
        >
          <SymbolView name="house.fill" tintColor={MAIZE} size={28} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BLUE,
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
    fontSize: 24,
    fontWeight: "800",
    color: "#FFF",
    marginLeft: 10,
  },
  filterBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.1)",
  },
  filterButton: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 8,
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
    fontSize: 12,
    color: "#FFF",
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
    backgroundColor: "#FFF",
    borderRadius: 12,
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
    color: "#FFF",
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
    backgroundColor: "#FFF",
    width: "85%",
    borderRadius: 20,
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
    borderRadius: 12,
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: BLUE_MID,
    textTransform: "uppercase",
    marginBottom: 6,
    marginTop: 12,
  },
  textInput: {
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: BLUE,
    borderWidth: 1,
    borderColor: "#DDD",
  },
  dropdownTrigger: {
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    padding: 12,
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
    gap: 8,
    marginBottom: 5,
  },
  catChip: {
    paddingHorizontal: 12,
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
    fontSize: 12,
    color: BLUE_MID,
  },
  catChipTextSelected: {
    color: "#FFF",
    fontWeight: "600",
  },
  statusRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 15,
  },
  statusChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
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
    fontSize: 12,
    color: "rgba(0,0,0,0.4)",
  },
  infoValue: {
    fontSize: 12,
    color: BLUE_MID,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: MAIZE,
    borderRadius: 12,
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
    fontSize: 16,
    fontWeight: "800",
    color: BLUE,
  },
  modalTitle: {
    fontSize: 18,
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
    fontSize: 16,
    color: BLUE_MID,
    textAlign: "center",
  },
  selectedOptionText: {
    color: MAIZE,
    fontWeight: "700",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: MAIZE,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  homeButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: BLUE,
    alignItems: "center",
    justifyContent: "center",
  },
});
