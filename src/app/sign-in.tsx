import { getPortalAccess, type PortalRole } from "@/lib/auth/authorization";
import { authStyles as styles } from "@/styles/auth-styles";
import { BLUE } from "@/styles/theme";
import { supabase } from "@/lib/supabase/client";
import * as Linking from "expo-linking";
import { type Href, Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

WebBrowser.maybeCompleteAuthSession();

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as any).message);
  }
  return String(error);
}

export default function SignIn() {
  const { role: roleParam } = useLocalSearchParams<{ role?: string | string[] }>();
  const role: PortalRole = roleParam === "admin" ? "admin" : "student";
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goToAuthorizedRoute = useCallback(async () => {
    const result = await getPortalAccess(role);
    if (result === "allowed") {
      router.replace((role === "admin" ? "/admin" : "/client") as Href);
    } else if (result !== "signed-out") {
      router.replace({ pathname: "/unauthorized", params: { reason: result } } as Href);
    }
  }, [role, router]);

  useEffect(() => {
    let active = true;
    void goToAuthorizedRoute()
      .catch((checkError: unknown) => {
        if (active) setError(getErrorMessage(checkError));
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [goToAuthorizedRoute]);

  const signInWithGoogle = async () => {
    setBusy(true);
    setError(null);
    try {
      const redirectTo = "michiganfound://auth/callback";
      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo, skipBrowserRedirect: true },
      });

      if (oauthError) throw oauthError;
      if (!data.url) throw new Error("Supabase did not return a Google sign-in URL.");

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== "success") return;

      const callbackUrl = new URL(result.url);
      const callbackError =
        callbackUrl.searchParams.get("error_description") ?? callbackUrl.searchParams.get("error");
      if (callbackError) throw new Error(callbackError);

      const code = callbackUrl.searchParams.get("code");
      if (!code) throw new Error("The Google sign-in callback did not include an authorization code.");

      const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
      if (exchangeError) throw exchangeError;

      await goToAuthorizedRoute();
    } catch (signInError: unknown) {
      setError(getErrorMessage(signInError));
    } finally {
      setBusy(false);
    }
  };

  if (checkingSession) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Stack.Screen options={{ headerShown: false, title: "Sign in" }} />
        <View style={styles.loading}>
          <ActivityIndicator color="#FFCB05" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false, title: "Sign in" }} />
      <View style={styles.container}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>University of Michigan</Text>
          <Text style={styles.title}>Sign in to continue</Text>
          <Text style={styles.subtitle}>
            {role === "admin" ? "Staff Admin access" : "Student Portal access"}{"\n"}
            Use your @umich.edu Google account.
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
            disabled={busy}
            onPress={() => void signInWithGoogle()}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          >
            {busy ? (
              <ActivityIndicator color={BLUE} />
            ) : (
              <Text style={styles.buttonText}>Continue with Google</Text>
            )}
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/" as Href)}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.secondaryButtonText}>Back to home</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
