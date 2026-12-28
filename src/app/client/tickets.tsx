import { type Href, Stack, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { fetchCatalogQueries } from "@/lib/campus/catalog-service";
import type { CatalogQuery } from "@/lib/types/database";
import { MAIZE, SPACING } from "@/styles/theme";
import { screenShellStyles } from "@/styles/screen-shell-styles";
import { ticketStyles } from "@/styles/ticket-styles";

function formatDateTime(date: Date): string {
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function TicketCard({ ticket }: { ticket: CatalogQuery }) {
  return (
    <View style={styles.previewCard}>
      <Text style={styles.previewTitle}>Ticket {ticket.id.slice(0, 8)}</Text>
      <Text style={styles.previewLine}>Category: {ticket.category || "(none)"}</Text>
      <Text style={styles.previewLine}>Description: {ticket.description || "(none)"}</Text>
      <Text style={styles.previewLine}>
        Date lost: {formatDateTime(new Date(ticket.date_lost))}
      </Text>
      <Text style={styles.previewLine}>Location: {ticket.location_lost || "(none)"}</Text>
      <Text style={styles.previewLine}>
        Submitted: {formatDateTime(new Date(ticket.submitted_at))}
      </Text>
    </View>
  );
}

export default function TicketsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tickets, setTickets] = useState<CatalogQuery[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTickets() {
      try {
        const data = await fetchCatalogQueries();
        setTickets(data);
      } catch (error) {
        console.error("Found: Error loading tickets:", error);
      } finally {
        setLoading(false);
      }
    }
    loadTickets();
  }, []);

  return (
    <SafeAreaView style={screenShellStyles.safeArea} edges={[]}>
      <Stack.Screen options={{ headerShown: false, title: "Tickets" }} />
      <ScrollView contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 32 }]}>
        <Text style={styles.pageTitle}>Your Past Lost Items</Text>
        
        {loading ? (
          <ActivityIndicator size="large" color={MAIZE} style={{ marginTop: SPACING.xxl }} />
        ) : tickets.length === 0 ? (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>No tickets yet</Text>
            <Text style={styles.previewLine}>
              Reports you submit will show up here so you can scroll through them.
            </Text>
          </View>
        ) : (
          tickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} />)
        )}
      </ScrollView>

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
            fallback={<Text style={screenShellStyles.homeFallback}>⌂</Text>}
          />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = ticketStyles