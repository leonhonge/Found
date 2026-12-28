import { PortalSignOutButton } from "@/components/portal-sign-out-button";
import { landingStyles } from "@/styles/landing-styles";
import { SPACING } from "@/styles/theme";
import { type Href, Stack, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false, title: "Found Admin" }} />
      <PortalSignOutButton />
      <View style={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>Staff Control Panel</Text>
          <Text style={styles.title}>Admin Portal</Text>
          <View style={styles.accentBar} />
          <Text style={styles.subtitle}>Log found items and manage campus inventory.</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/admin/lost" as Href)}
            style={({ pressed }) => [styles.card, pressed && styles.buttonPressed]}
          >
            <View style={{ gap: SPACING.xxs }}>
              <Text style={styles.cardTitle}>New Report</Text>
              <Text style={styles.cardSubtitle}>Catalog a newly found item with AI identification.</Text>
            </View>
            <View style={styles.button}>
              <Text style={styles.buttonText}>Report Lost Item</Text>
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/admin/tickets" as Href)}
            style={({ pressed }) => [styles.card, pressed && styles.buttonPressed]}
          >
            <View style={{ gap: SPACING.xxs }}>
              <Text style={styles.cardTitle}>Inventory Catalog</Text>
              <Text style={styles.cardSubtitle}>Review and manage all submitted items and tickets.</Text>
            </View>
            <View style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>View Catalog</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = landingStyles;