import { loadBuildings } from "@/lib/campus/umich-buildings";
import { Stack, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, Alert, Keyboard, Pressable, Text, TextInput, View } from "react-native";
import MapView, { Marker, type MapPressEvent } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Coordinates } from "@/lib/campus/location-service";
import {
  findBuildingsWithinRadius,
  getLabelForCoordinates,
  SEARCH_RADIUS_METERS,
} from "@/lib/campus/location-service";
import { clearMarker, getMarker, saveMarker } from "@/lib/campus/marker-store";
import { locationStyles } from "@/styles/location-styles";
import { MAIZE } from "@/styles/theme";

const DEFAULT_REGION = {
  latitude: 42.278,
  longitude: -83.7382,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Lazy initializers: start from the saved pin if there is one.
  const [initialRegion] = useState(() => {
    const saved = getMarker();
    return saved
      ? { ...DEFAULT_REGION, latitude: saved.latitude, longitude: saved.longitude }
      : DEFAULT_REGION;
  });
  const [draft, setDraft] = useState<Coordinates | null>(() => {
    const saved = getMarker();
    return saved ? { latitude: saved.latitude, longitude: saved.longitude } : null;
  });
  const [saving, setSaving] = useState(false);

  function onMapPress(e: MapPressEvent) {
    if (Keyboard.isVisible()) {
      Keyboard.dismiss();
      return;
    }
    setDraft(e.nativeEvent.coordinate);
  }

  async function onSave() {
    if (!draft) {
      Alert.alert("No pin dropped", "Tap the map to place a pin first.");
      return;
    }
    setSaving(true);
    try {
      const [label, nearbyBuildings] = await Promise.all([
        getLabelForCoordinates(draft.latitude, draft.longitude),
        findBuildingsWithinRadius(draft, SEARCH_RADIUS_METERS),
      ]);
      saveMarker({ ...draft, label, nearbyBuildings, savedAt: Date.now() });
      router.back();
    } finally {
      setSaving(false);
    }
  }

  async function onClear() {
    setDraft(null);
    clearMarker();
    setQuery("");
    mapRef.current?.animateToRegion(DEFAULT_REGION);
  }

  const mapRef = useRef<MapView>(null);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  async function onSearch() {
    const text = query.trim();
    if (!text || searching) return;

    Keyboard.dismiss();
    setSearching(true);
    try {
      const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const q = normalize(text);
      const has = (s: string) => q.length >= 2 && normalize(s).includes(q);

      const buildings = await loadBuildings();
      const building =
        buildings.find((b) => b.aliases?.some(has)) ??
        buildings.find((b) => has(b.name));

      let coords: Coordinates;
      if (building) {
        coords = { latitude: building.latitude, longitude: building.longitude };
        setQuery(building.name);
      } 

      if (!building) {
        Alert.alert("Not found", "Try a street address, or tap the map instead.");
        return;
      }
      coords = { latitude: building.latitude, longitude: building.longitude };

      setDraft(coords);
      mapRef.current?.animateToRegion({ ...coords, latitudeDelta: 0.008, longitudeDelta: 0.008 }, 1000);
    } catch {
      Alert.alert("Search failed", "Check your connection and try again.");
    } finally {
      setSearching(false);
    }
  }

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ title: "Pin where you lost it" }} />

      <MapView ref={mapRef} style={styles.flex} initialRegion={initialRegion} onPress={onMapPress} onPanDrag={() => Keyboard.dismiss()}>
        {draft && (
          <>
            <Marker
              coordinate={draft}
              draggable
              onDragEnd={(e) => setDraft(e.nativeEvent.coordinate)}
              pinColor={MAIZE}
            />
          </>
        )}
      </MapView>
      <View
        style={{
          position: "absolute", top: insets.top + 50, left: 12, right: 12,
          flexDirection: "row", alignItems: "center",
          backgroundColor: "#FFF", borderRadius: 12, paddingHorizontal: 14,
          elevation: 4, shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 2 },
        }}
      >
        <TextInput
          style={{ flex: 1, height: 46, color: "#000" }}
          placeholder="Search a building or address"
          placeholderTextColor="#777"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={onSearch}
          returnKeyType="search"
          autoCorrect={false}
        />
        {searching && <ActivityIndicator color="#00274C" />}
        {query.length > 0 && !searching && (
        <Pressable onPress={() => setQuery("")} hitSlop={12} accessibilityLabel="Clear search">
          <Text style={{ fontSize: 18, color: "#777" }}>✕</Text>
        </Pressable>
      )}
      </View>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Text style={styles.hint}>
          {draft
            ? `${draft.latitude.toFixed(5)}, ${draft.longitude.toFixed(5)}`
            : "Tap the map to drop a pin. Drag it to adjust."}
        </Text>
        <View style={styles.row}>
          <Pressable style={[styles.btn, styles.secondary]} onPress={onClear} disabled={saving}>
            <Text style={styles.secondaryText}>Clear Entry</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.primary]} onPress={onSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#00274C" />
            ) : (
              <Text style={styles.primaryText}>Save location</Text>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = locationStyles;