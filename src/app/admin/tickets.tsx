import { Image } from "expo-image";
import { Stack, useRouter, type Href } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Modal, Pressable, ScrollView as RNScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { getBuildings, type Building } from "@/lib/campus/buildings";
import { fetchCatalogPaged, getCatalogImageUrl, updateCatalogItem } from "@/lib/campus/catalog-service";
import { ITEM_CATEGORIES } from "@/lib/constants/item-categories";
import type { CatalogItem } from "@/lib/types/database";
import {
  ADMIN_CATALOG_COLUMN_COUNT,
  adminCatalogStyles as styles,
} from "@/styles/admin-catalog-styles";
import { screenShellStyles } from "@/styles/screen-shell-styles";
import { BLUE, BLUE_MID, MAIZE } from "@/styles/theme";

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

function getStartDate(days: number | null): string | undefined {
  if (!days) return undefined;
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function FilterButton({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.filterButton} onPress={onPress}>
      <Text style={styles.filterLabel}>{label}</Text>
      <Text style={styles.filterValue} numberOfLines={1}>
        {value}
      </Text>
      <SymbolView name="chevron.down" size={12} tintColor={MAIZE} />
    </Pressable>
  );
}

export default function AdminCatalogScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // State for items and pagination
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [page, setPage] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [loadedFilterKey, setLoadedFilterKey] = useState<string | null>(null);

  // State for filters
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [selectedTime, setSelectedTime] = useState(TIME_FILTERS[0]);
  const [selectedStatus, setSelectedStatus] = useState(STATUS_FILTERS[0]);
  const filterKey = JSON.stringify([
    selectedCategory,
    selectedBuilding?.id ?? null,
    selectedTime.value,
    selectedStatus.value,
  ]);
  const filterKeyRef = useRef(filterKey);
  const loading = loadedFilterKey !== filterKey;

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

  useEffect(() => {
    filterKeyRef.current = filterKey;
  }, [filterKey]);

  useEffect(() => {
    let active = true;
    const loadBuildings = async () => {
      try {
        const data = await getBuildings();
        if (active) setBuildings(data);
      } catch (err) {
        if (active) console.error("Found: Error loading buildings:", err);
      }
    };
    void loadBuildings();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadInitialPage = async () => {
      try {
        const data = await fetchCatalogPaged({
          page: 0,
          limit: 20,
          category: selectedCategory,
          buildingId: selectedBuilding?.id,
          dateFrom: getStartDate(selectedTime.value),
          status: selectedStatus.value as any,
        });
        if (!active) return;

        setItems(data);
        setHasMore(data.length === 20);
        setPage(1);
      } catch (err) {
        if (!active) return;
        console.error("Found: Error loading catalog:", err);
        setPage(0);
        setHasMore(true);
      } finally {
        if (active) setLoadedFilterKey(filterKey);
      }
    };
    void loadInitialPage();

    return () => {
      active = false;
    };
  }, [filterKey, selectedCategory, selectedBuilding, selectedTime, selectedStatus]);

  const loadMoreItems = useCallback(async () => {
    if (loading || !hasMore || loadingMore) return;

    const requestFilterKey = filterKey;
    setLoadingMore(true);
    try {
      const data = await fetchCatalogPaged({
        page,
        limit: 20,
        category: selectedCategory,
        buildingId: selectedBuilding?.id,
        dateFrom: getStartDate(selectedTime.value),
        status: selectedStatus.value as any,
      });
      if (requestFilterKey !== filterKeyRef.current) return;

      setItems((previousItems) => [...previousItems, ...data]);
      setHasMore(data.length === 20);
      setPage((currentPage) => currentPage + 1);
    } catch (err) {
      if (requestFilterKey === filterKeyRef.current) {
        console.error("Found: Error loading catalog:", err);
      }
    } finally {
      setLoadingMore(false);
    }
  }, [
    filterKey,
    hasMore,
    loading,
    loadingMore,
    page,
    selectedCategory,
    selectedBuilding,
    selectedTime,
    selectedStatus,
  ]);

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

  return (
    <SafeAreaView style={screenShellStyles.safeArea} edges={[]}>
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

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={MAIZE} />
        </View>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={ADMIN_CATALOG_COLUMN_COUNT}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.columnWrapper}
          onEndReached={() => void loadMoreItems()}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={MAIZE} style={styles.loadingMore} /> : <View />}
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

      <View style={[screenShellStyles.footer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Home"
          style={screenShellStyles.homeButton}
          onPress={() => router.replace("/admin" as Href)}
        >
          <SymbolView name="house.fill" tintColor={MAIZE} size={28} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
