import { apiClient } from "./client";

export async function registerPushToken(
  token: string,
  platform: "IOS" | "ANDROID" | "WEB",
): Promise<void> {
  try {
    await apiClient.post("/api/notifications/register-token", {
      token,
      platform,
    });
  } catch (err) {
    console.warn("[push] token registration failed:", err);
  }
}

export async function unregisterPushToken(token: string): Promise<void> {
  try {
    await apiClient.delete("/api/notifications/unregister-token", {
      data: { token },
    });
  } catch (err) {
    console.warn("[push] token unregistration failed:", err);
  }
}
