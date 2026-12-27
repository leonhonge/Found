import { landingStyles } from "@/styles/landing-styles";
import { SPACING } from "@/styles/theme";
import { type Href, Stack, useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false, title: "Michigan Found" }} />
      <View style={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>University of Michigan</Text>
          <Text style={styles.title}>Michigan Found</Text>
          <View style={styles.accentBar} />
          <Text style={styles.subtitle}>Welcome to the official campus lost and found ecosystem.</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: "/sign-in", params: { role: "student" } } as Href)}
            style={({ pressed }) => [styles.card, pressed && styles.buttonPressed]}
          >
            <View style={{ gap: SPACING.xxs }}>
              <Text style={styles.cardTitle}>Student Portal</Text>
              <Text style={styles.cardSubtitle}>Search for your lost items across campus buildings.</Text>
            </View>
            <View style={styles.button}>
              <Text style={styles.buttonText}>Enter Student View</Text>
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: "/sign-in", params: { role: "admin" } } as Href)}
            style={({ pressed }) => [styles.card, pressed && styles.buttonPressed, { borderColor: "rgba(255, 203, 5, 0.3)" }]}
          >
            <View style={{ gap: SPACING.xxs }}>
              <Text style={styles.cardTitle}>Staff Admin</Text>
              <Text style={styles.cardSubtitle}>Manage found inventory and process student reports.</Text>
            </View>
            <View style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Enter Admin View</Text>
            </View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = landingStyles;