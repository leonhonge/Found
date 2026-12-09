import { supabase } from "@/lib/supabase/client";
import { landingStyles as styles } from "@/styles/landing-styles";
import { type Href, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

export function PortalSignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signOut = async () => {
    setBusy(true);
    setError(null);
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      router.replace("/" as Href);
    } catch (signOutError: unknown) {
      setError(signOutError instanceof Error ? signOutError.message : String(signOutError));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.signOutContainer}>
      {error ? <Text accessibilityRole="alert" style={styles.signOutError}>{error}</Text> : null}
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={() => void signOut()}
        style={({ pressed }) => [styles.signOutButton, pressed && styles.buttonPressed]}
      >
        <Text style={styles.signOutText}>{busy ? "Signing out..." : "Sign out"}</Text>
      </Pressable>
    </View>
  );
}
