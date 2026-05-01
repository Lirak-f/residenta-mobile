import React, { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuthStore } from "../store/authStore";
import { useMe } from "../api/authHooks";
import { AuthNavigator } from "./AuthNavigator";
import { AppNavigator } from "./AppNavigator";
import EmailVerificationScreen from "../screens/Auth/EmailVerificationScreen";

export type AppStackParamList = {
  Tabs: undefined;
  EmailVerification: { email: string; modal: true };
};

const AppStack = createNativeStackNavigator<AppStackParamList>();

const AppStackNavigator = () => (
  <AppStack.Navigator screenOptions={{ headerShown: false }}>
    <AppStack.Screen name="Tabs" component={AppNavigator} />
    <AppStack.Screen
      name="EmailVerification"
      component={EmailVerificationScreen}
      options={{ presentation: "modal" }}
    />
  </AppStack.Navigator>
);

export const RootNavigator = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const loadAuth = useAuthStore((state) => state.loadAuth);

  useEffect(() => {
    loadAuth();
  }, [loadAuth]);

  // Fetch and update user data when authenticated
  useMe();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0D94FE" />
      </View>
    );
  }

  return (
    <NavigationContainer key={isAuthenticated ? "app" : "auth"}>
      {isAuthenticated ? <AppStackNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "#0D1117",
    justifyContent: "center",
    alignItems: "center",
  },
});
