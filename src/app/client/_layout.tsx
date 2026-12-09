import { usePortalAccess } from "@/lib/auth/use-portal-access";
import { authStyles as styles } from "@/styles/auth-styles";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack } from "expo-router";

export default function RootLayout() {
  const { allowed, error } = usePortalAccess("student");

  if (!allowed) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loading}>
          {error ? (
            <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
          ) : (
            <ActivityIndicator color="#FFCB05" />
          )}
        </View>
      </SafeAreaView>
    );
  }

  return <Stack screenOptions={{ title: "Found" }} />;
}