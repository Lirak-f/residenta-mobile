import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { useAuthStore } from "../store/authStore";
import { registerPushToken } from "../api/notificationsApi";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function usePushNotifications() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;

    (async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") return;

      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: "9a34552b-475b-45ef-8324-e8d9cc5066b5",
      });

      const platform: "IOS" | "ANDROID" | "WEB" =
        Platform.OS === "ios"
          ? "IOS"
          : Platform.OS === "android"
            ? "ANDROID"
            : "WEB";

      await registerPushToken(tokenData.data, platform);
    })();
  }, [isAuthenticated]);
}
