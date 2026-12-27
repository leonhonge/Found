import { Image } from "expo-image";
import { type Href, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  Text,
  View
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { claimCatalogItem, findMatchingItems, getCatalogImageUrl } from "@/lib/campus/catalog-service";
import type { ItemCategory } from "@/lib/constants/item-categories";
import type { CatalogItem } from "@/lib/types/database";
import {
  ITEM_RESULTS_COLUMN_COUNT,
  itemResultsStyles as styles,
} from "@/styles/item-results-styles";
import { screenShellStyles } from "@/styles/screen-shell-styles";
import { BLUE, MAIZE } from "@/styles/theme";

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
    <SafeAreaView style={screenShellStyles.safeArea} edges={[]}>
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
          numColumns={ITEM_RESULTS_COLUMN_COUNT}
          contentContainerStyle={styles.gridContent}
          columnWrapperStyle={styles.columnWrapper}
        />
      )}

      <View style={[screenShellStyles.footer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Home"
          style={screenShellStyles.homeButton}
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
                  Submit a ticket to claim these {selectedItem.description} from <Text style={{ fontWeight: "800" }}>{selectedItem.front_desk_buildings?.name || "The Duderstadt Center"}</Text>. It will be removed from the catalog for 24 hours, but you&apos;ll still need to pick it up.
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
