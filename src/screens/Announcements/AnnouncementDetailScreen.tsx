import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AnnouncementsStackParamList } from "../../navigation/AnnouncementsNavigator";
import {
  useAnnouncement,
  useDeleteAnnouncement,
} from "../../api/announcementsHooks";
import { useAuthStore } from "../../store/authStore";
import { formatDateAlbanian } from "@/utils/dateHelpers";
import { getApiError } from "../../utils/errorHelpers";

type NavigationProp = NativeStackNavigationProp<
  AnnouncementsStackParamList,
  "AnnouncementDetail"
>;

type AnnouncementDetailRouteProp = RouteProp<
  AnnouncementsStackParamList,
  "AnnouncementDetail"
>;

const AnnouncementDetailScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AnnouncementDetailRouteProp>();
  const { announcementId } = route.params;
  const { user } = useAuthStore();

  const {
    data: announcement,
    isLoading,
    error,
  } = useAnnouncement(announcementId);
  const { mutate: deleteAnnouncement, isPending: isDeleting } =
    useDeleteAnnouncement();

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  const handleEdit = () => {
    navigation.navigate("CreateAnnouncement", { announcementId });
  };

  const handleDelete = () => {
    Alert.alert(
      "Fshi Njoftimin",
      "A jeni të sigurt që dëshironi të fshini këtë njoftim? Ky veprim nuk mund të zhbëhet.",
      [
        {
          text: "Anulo",
          style: "cancel",
        },
        {
          text: "Fshi",
          style: "destructive",
          onPress: () => {
            deleteAnnouncement(announcementId, {
              onSuccess: () => {
                Alert.alert("Sukses", "Njoftimi u fshi me sukses!", [
                  {
                    text: "OK",
                    onPress: () => navigation.goBack(),
                  },
                ]);
              },
              onError: (error: unknown) => {
                Alert.alert(
                  "Gabim",
                  getApiError(
                    error,
                    "Diçka shkoi keq. Ju lutem provoni përsëri.",
                  ),
                );
              },
            });
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={24}
              color="#9CA3AF"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detajet e Njoftimit</Text>
          <View style={styles.iconButton} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#137fec" />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !announcement) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={24}
              color="#9CA3AF"
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detajet e Njoftimit</Text>
          <View style={styles.iconButton} />
        </View>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={48}
            color="#EF4444"
          />
          <Text style={styles.errorText}>
            Njoftimi nuk u gjet ose nuk keni akses
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons
            name="chevron-left"
            size={24}
            color="#9CA3AF"
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detajet e Njoftimit</Text>
        <View style={styles.iconButton} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Announcement Content */}
        <View style={styles.announcementContainer}>
          {/* Title */}
          <Text style={styles.title}>{announcement.title}</Text>

          {/* Meta Information */}
          <View style={styles.metaContainer}>
            <View style={styles.metaRow}>
              <MaterialCommunityIcons
                name="office-building"
                size={16}
                color="#6B7280"
              />
              <Text style={styles.metaText}>
                {announcement.building?.name || ""}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <MaterialCommunityIcons
                name="calendar"
                size={16}
                color="#6B7280"
              />
              <Text style={styles.metaText}>
                {formatDateAlbanian(announcement.createdAt)}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <MaterialCommunityIcons
                name="account"
                size={16}
                color="#6B7280"
              />
              <Text style={styles.metaText}>
                {announcement.createdBy?.fullName || ""}
              </Text>
            </View>
          </View>

          {/* Content */}
          <View style={styles.contentContainer}>
            <Text style={styles.contentText}>{announcement.content}</Text>
          </View>

          {/* Admin Actions */}
          {isAdmin && (
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.editButton}
                onPress={handleEdit}
                disabled={isDeleting}
              >
                <MaterialCommunityIcons
                  name="pencil"
                  size={20}
                  color="#137fec"
                />
                <Text style={styles.editButtonText}>Ndrysho</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <ActivityIndicator color="#EF4444" size="small" />
                ) : (
                  <>
                    <MaterialCommunityIcons
                      name="delete"
                      size={20}
                      color="#EF4444"
                    />
                    <Text style={styles.deleteButtonText}>Fshi</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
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
  announcementContainer: {
    padding: 16,
    gap: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    lineHeight: 32,
  },
  metaContainer: {
    gap: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  contentContainer: {
    backgroundColor: "rgba(31, 41, 55, 0.3)",
    borderRadius: 8,
    padding: 16,
  },
  contentText: {
    fontSize: 16,
    color: "#E5E7EB",
    lineHeight: 24,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(19, 127, 236, 0.1)",
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#137fec",
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#137fec",
  },
  deleteButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#EF4444",
  },
});

export default AnnouncementDetailScreen;
