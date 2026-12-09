import { Image } from "expo-image";
import { type Href, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { claimCatalogItem, findMatchingItems, getCatalogImageUrl } from "@/lib/campus/catalog-service";
import type { ItemCategory } from "@/lib/constants/item-categories";
import type { CatalogItem } from "@/lib/types/database";
import { BLUE, MAIZE, MAIZE_SOFT } from "@/styles/theme";

const { width } = Dimensions.get("window");
const COLUMN_COUNT = 2;
const GAP = 12;
const ITEM_WIDTH = (width - (GAP * (COLUMN_COUNT + 1))) / COLUMN_COUNT;

export default function ItemResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { buildingIds, lostFrom, lostUntil, ticketDescription, category } =
  useLocalSearchParams<{
    buildingIds?: string;
    lostFrom?: string;
    lostUntil?: string;
    ticketDescription?: string;
    category?: ItemCategory;
  }>();

const [attempt, setAttempt] = useState(0);
const [result, setResult] = useState<{
  key: string;
  items: CatalogItem[];
  error: string | null;
} | null>(null);
const [loadingMore, setLoadingMore] = useState(false);

// Identifies the current search. Changes when params change or on retry.
const requestKey = JSON.stringify([
  buildingIds, lostFrom, lostUntil, ticketDescription, category, attempt,
]);

const current = result?.key === requestKey ? result : null;
const loading = Boolean(buildingIds && lostFrom && lostUntil) && !current;
const items = current?.items ?? [];
const error = current?.error ?? null;

const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
const [isSubmittingClaim, setIsSubmittingClaim] = useState(false);

const handleClaimSubmit = async () => {
  if (!selectedItem) return;
  setIsSubmittingClaim(true);
  try {
    await claimCatalogItem(selectedItem.id);
    setResult((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        items: prev.items.filter((i) => i.id !== selectedItem.id),
      };
    });
    setSelectedItem(null);
    Alert.alert(
      "Success",
      "Your claim ticket has been submitted. The item will be held for 24 hours.",
      [{ text: "OK", onPress: () => router.replace("/client" as Href) }]
    );
  } catch (err: any) {
    Alert.alert("Error", err.message || "Failed to submit claim. Please try again.");
  } finally {
    setIsSubmittingClaim(false);
  }
};

useEffect(() => {
  if (!buildingIds || !lostFrom || !lostUntil) return;

  let cancelled = false;

  const search = async () => {
    try {
      const matches = await findMatchingItems({
        buildingIds: JSON.parse(buildingIds) as number[],
        lostFrom,
        lostUntil,
        ticketDescription: ticketDescription || "",
        category: category as ItemCategory,
        limit: 20,
      });
      if (!cancelled) {
        setResult({ key: requestKey, items: matches, error: null });
      }
    } catch (err) {
      console.error("Found: Error loading matches:", err);
      if (!cancelled) {
        setResult({
          key: requestKey,
          items: [],
          error: "Unable to complete search. Please check your connection.",
        });
      }
    }
  };

  search();

  return () => {
    cancelled = true;
  };
}, [requestKey, buildingIds, lostFrom, lostUntil, ticketDescription, category])

  const renderItem = ({ item }: { item: CatalogItem }) => {
    const imageUrl = getCatalogImageUrl(item.image_path);
    
    return (
      <View style={styles.itemCard}>
        <Pressable 
          style={styles.imageContainer}
          onPress={() => {
              // Future: Navigate to detail view
          }}
        >
          {imageUrl ? (
            <Image 
              source={{ uri: imageUrl }} 
              style={styles.itemImage}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.itemImage, styles.placeholderImage]}>
               <SymbolView 
                  name={{ ios: "photo", android: "image", web: "image" }} 
                  tintColor={BLUE} 
                  size={32} 
              />
            </View>
          )}
        </Pressable>
        <Pressable 
          style={styles.claimBadge}
          onPress={() => setSelectedItem(item)}
        >
          <Text style={styles.claimBadgeText}>Claim</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={[]}>
      <Stack.Screen options={{ headerShown: false, title: "Matches" }} />
      
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <SymbolView 
            name={{ ios: "chevron.left", android: "arrow_back", web: "arrow_back" }} 
            tintColor="#FFF" 
            size={24} 
          />
        </Pressable>
        <Text style={styles.headerTitle}>Potential Matches</Text>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={MAIZE} />
          <Text style={styles.loadingText}>Searching for matches...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryButton} onPress={() => setAttempt((n) => n+1)}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : items.length === 0 ? (
        <View style={styles.centerContainer}>
          <SymbolView 
            name={{ ios: "questionmark.circle", android: "help_outline", web: "help_outline" }} 
            tintColor={MAIZE} 
            size={64} 
          />
          <Text style={styles.emptyTitle}>No matches found</Text>
          <Text style={styles.emptySubtitle}>
            We could not find any items matching your description near those locations.
          </Text>
          <Pressable 
            style={styles.homeActionButton} 
            onPress={() => router.replace("/client" as Href)}
          >
            <Text style={styles.homeActionText}>Back to Home</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={COLUMN_COUNT}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.columnWrapper}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            // Pagination logic would go here
          }}
          ListFooterComponent={loadingMore ? <ActivityIndicator color={MAIZE} style={{ margin: 20 }} /> : <View />}
        />
      )}

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Home"
          style={styles.homeButton}
          onPress={() => router.replace("/client" as Href)}
        >
          <SymbolView
            name={{ ios: "house.fill", android: "home", web: "home" }}
            tintColor={MAIZE}
            size={28}
          />
        </Pressable>
      </View>

      <Modal
        visible={!!selectedItem}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.claimModalCard}>
            {selectedItem && (
              <>
                <Image 
                  source={{ uri: getCatalogImageUrl(selectedItem.image_path) || "" }} 
                  style={styles.modalItemImage}
                  contentFit="cover"
                />
                <Text style={styles.modalTitle}>Claim this item?</Text>
                <Text style={styles.modalDescription}>
                  Submit a ticket to claim these {selectedItem.description} from <Text style={{ fontWeight: "800" }}>{selectedItem.front_desk_buildings?.name || "The Duderstadt Center"}</Text>. It will be removed from the catalog for 24 hours, but you'll still need to pick it up.
                </Text>
                
                <View style={styles.modalActions}>
                  <Pressable 
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setSelectedItem(null)}
                    disabled={isSubmittingClaim}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </Pressable>
                  <Pressable 
                    style={[styles.modalButton, styles.submitButton]}
                    onPress={handleClaimSubmit}
                    disabled={isSubmittingClaim}
                  >
                    {isSubmittingClaim ? (
                      <ActivityIndicator color={BLUE} />
                    ) : (
                      <Text style={styles.submitButtonText}>Submit ticket</Text>
                    )}
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
    paddingBottom: 15,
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
    fontSize: 12,
    fontWeight: "700",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  claimModalCard: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 24,
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
  },
  modalItemImage: {
    width: 120,
    height: 120,
    borderRadius: 16,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: BLUE,
    marginBottom: 12,
    textAlign: "center",
  },
  modalDescription: {
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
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
    fontSize: 16,
  },
  submitButtonText: {
    color: BLUE,
    fontWeight: "700",
    fontSize: 16,
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  loadingText: {
    marginTop: 15,
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  errorText: {
    color: "#FFF",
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
    color: "#FFF",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 20,
  },
  emptySubtitle: {
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    marginTop: 10,
    fontSize: 14,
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
    fontSize: 16,
    fontWeight: "800",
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
