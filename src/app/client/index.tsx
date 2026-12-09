import { PortalSignOutButton } from "@/components/portal-sign-out-button";
import { landingStyles } from "@/styles/landing-styles";
import { type Href, Stack, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false, title: "Found Student" }} />
      <PortalSignOutButton />
      <View style={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>Student Services</Text>
          <Text style={styles.title}>Student Portal</Text>
          <View style={styles.accentBar} />
          <Text style={styles.subtitle}>Find your lost items and track your active inquiries.</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/client/lost" as Href)}
            style={({ pressed }) => [styles.card, pressed && styles.buttonPressed]}
          >
            <View style={{ gap: 4 }}>
              <Text style={styles.cardTitle}>Find Lost Item</Text>
              <Text style={styles.cardSubtitle}>Start a search for an item you lost on campus.</Text>
            </View>
            <View style={styles.button}>
              <Text style={styles.buttonText}>Start Search</Text>
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/client/tickets" as Href)}
            style={({ pressed }) => [styles.card, pressed && styles.buttonPressed]}
          >
            <View style={{ gap: 4 }}>
              <Text style={styles.cardTitle}>Past Tickets</Text>
              <Text style={styles.cardSubtitle}>View your history of reports and their status.</Text>
            </View>
            <View style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>View History</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = landingStyles;