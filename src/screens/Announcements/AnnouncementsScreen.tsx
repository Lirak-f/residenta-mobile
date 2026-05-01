import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AnnouncementsStackParamList } from "../../navigation/AnnouncementsNavigator";
import { useAnnouncements } from "../../api/announcementsHooks";
import { useAuthStore } from "../../store/authStore";
import {
  getEmptyStateMessage,
  truncateContent,
} from "../../utils/announcementHelpers";
import { formatDateAlbanian } from "@/utils/dateHelpers";

type NavigationProp = NativeStackNavigationProp<
  AnnouncementsStackParamList,
  "AnnouncementsList"
>;

const AnnouncementsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuthStore();
  const { data: announcements, isLoading, error } = useAnnouncements();

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <View style={styles.iconButton} />
        <Text style={styles.headerTitle}>Njoftimet</Text>
        <View style={styles.iconButton} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Loading State */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#137fec" />
          </View>
        )}

        {/* Error State */}
        {error && (
          <View style={styles.errorContainer}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={48}
              color="#EF4444"
            />
            <Text style={styles.errorText}>
              Gabim në ngarkimin e njoftimeve
            </Text>
          </View>
        )}

        {/* Announcements List */}
        {!isLoading && !error && (
          <View style={styles.announcementsList}>
            {announcements && announcements.length > 0 ? (
              announcements.map((announcement) => (
                <TouchableOpacity
                  key={announcement.id}
                  style={styles.announcementCard}
                  onPress={() =>
                    navigation.navigate("AnnouncementDetail", {
                      announcementId: announcement.id,
                    })
                  }
                >
                  <View style={styles.announcementCardContent}>
                    <Text style={styles.announcementTitle}>
                      {announcement.title}
                    </Text>
                    <Text style={styles.announcementPreview}>
                      {truncateContent(announcement.content, 100)}
                    </Text>
                  </View>
                  <View style={styles.announcementCardFooter}>
                    <Text style={styles.announcementBuilding}>
                      {announcement.building?.name || ""}
                    </Text>
                    <Text style={styles.announcementDate}>
                      {formatDateAlbanian(announcement.createdAt)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyState}>
                <View style={styles.emptyStateIconContainer}>
                  <MaterialCommunityIcons
                    name="bullhorn-outline"
                    size={48}
                    color="#137fec"
                  />
                </View>
                <Text style={styles.emptyStateTitle}>
                  {getEmptyStateMessage(user?.role || "RESIDENT").split(".")[0]}
                </Text>
                {isAdmin && (
                  <Text style={styles.emptyStateDescription}>
                    Krijoni njoftimin tuaj të parë për të mbajtur banorët të
                    informuar për përditësimet dhe ngjarjet e ndërtesës.
                  </Text>
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button - Only for Admins */}
      {isAdmin && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("CreateAnnouncement", {})}
        >
          <MaterialCommunityIcons name="plus" size={28} color="#fff" />
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101922",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: "rgba(16, 25, 34, 0.8)",
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
  },
  content: {
    flex: 1,
    paddingTop: 16,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 64,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 64,
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 16,
    color: "#EF4444",
    textAlign: "center",
    marginTop: 16,
  },
  announcementsList: {
    paddingHorizontal: 16,
    gap: 16,
    paddingBottom: 100,
  },
  announcementCard: {
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
    padding: 16,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  announcementCardContent: {
    gap: 8,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  announcementPreview: {
    fontSize: 14,
    color: "#9CA3AF",
    lineHeight: 20,
  },
  announcementCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  announcementBuilding: {
    fontSize: 14,
    color: "#6B7280",
  },
  announcementDate: {
    fontSize: 14,
    color: "#6B7280",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 64,
    paddingHorizontal: 32,
  },
  emptyStateIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(19, 127, 236, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 16,
    color: "#9CA3AF",
    textAlign: "center",
    maxWidth: 300,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#137fec",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default AnnouncementsScreen;
