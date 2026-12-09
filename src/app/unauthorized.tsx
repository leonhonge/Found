import { supabase } from "@/lib/supabase/client";
import { authStyles as styles } from "@/styles/auth-styles";
import { type Href, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Unauthorized() {
  const { reason } = useLocalSearchParams<{ reason?: string | string[] }>();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const message =
    reason === "domain"
      ? "Only users signed in with a @umich.edu Google account can access Michigan Found."
      : reason === "admin"
        ? "Your account does not have permission to access the staff admin portal."
        : reason === "profile"
          ? "Your University of Michigan account is not registered for this app. Contact an administrator for access."
          : "You do not have permission to access this page.";
  const homeRoute = reason === "admin" ? "/client" : "/";

  const signOut = async () => {
    setBusy(true);
    setError(null);
    const { error: signOutError } = await supabase.auth.signOut();
    setBusy(false);
    if (signOutError) {
      setError(signOutError.message);
      return;
    }
    router.replace("/" as Href);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false, title: "Unauthorized" }} />
      <View style={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>Access denied</Text>
          <Text style={styles.title}>Unauthorized access</Text>
          <Text accessibilityRole="alert" style={styles.subtitle}>
            {message}
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace(homeRoute as Href)}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          >
            <Text style={styles.buttonText}>Go to home</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={busy}
            onPress={() => void signOut()}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.secondaryButtonText}>{busy ? "Signing out..." : "Sign out"}</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
