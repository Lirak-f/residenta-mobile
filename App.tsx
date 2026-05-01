import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { StatusBar } from "expo-status-bar";
import { usePushNotifications } from "./src/utils/usePushNotifications";

const queryClient = new QueryClient();

function AppWithPush() {
  usePushNotifications();
  return <RootNavigator />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="light" />
        <AppWithPush />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
