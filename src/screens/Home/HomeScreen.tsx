import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  Image,
  ImageBackground,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "../../store/authStore";
import { useResendVerification } from "../../api/authHooks";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { CompositeNavigationProp } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { AppTabsParamList } from "../../navigation/AppNavigator";
import type { AppStackParamList } from "../../navigation/RootNavigator";
import { useAnnouncements } from "@/api/announcementsHooks";
import { useMyFees } from "@/api/paymentsHooks";
import { useIssues } from "@/api/issuesHooks";
import { formatDateShort } from "../../utils/dateHelpers";
import {
  getAnnouncementTypeIcon,
  getAnnouncementTypeColor,
} from "../../utils/announcementTypeHelpers";
import { issueStatusMap, issueStatusColors } from "../../utils/issueHelpers";
import type { SubscriptionFee } from "../../types";

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<AppTabsParamList, "Home">,
  NativeStackNavigationProp<AppStackParamList>
>;

const DUE_SOON_DAYS = 7;
const PREVIEW_COUNT = 3;

const getUnpaidDueSoonOrOverdue = (fees: SubscriptionFee[]) => {
  const now = new Date();
  const unpaid = fees.filter((f) => f.status === "UNPAID");
  return unpaid.filter((f) => {
    const daysUntilDue = Math.ceil(
      (new Date(f.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );
    return daysUntilDue <= DUE_SOON_DAYS;
  });
};

const getDueLabel = (endDate: string) => {
  const now = new Date();
  const daysUntilDue = Math.ceil(
    (new Date(endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (daysUntilDue < 0) return "Pagesa e vonuar";
  if (daysUntilDue === 0) return "Pagesa duhet kryer sot";
  return `Afati per pagesë në ${daysUntilDue} ditë`;
};

const isOverdue = (endDate: string) => new Date(endDate) < new Date();

const HomeScreen = () => {
  const { user, clearAuth } = useAuthStore();
  const { data: announcementData } = useAnnouncements();
  const { data: issuesData } = useIssues();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { mutate: resendVerification } = useResendVerification();

  const isResident = user?.role === "RESIDENT";
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const { data: myFees } = useMyFees(false);

  const alertFees = isResident ? getUnpaidDueSoonOrOverdue(myFees ?? []) : [];
  const urgentFee = alertFees[0] ?? null;
  const totalOwed = alertFees.reduce((sum, f) => sum + Number(f.amount), 0);

  const recentIssues = (issuesData ?? []).slice(0, PREVIEW_COUNT);
  const recentAnnouncements = (announcementData ?? []).slice(0, PREVIEW_COUNT);

  const handleLogout = () => {
    Alert.alert("Dil", "Jeni të sigurt që dëshironi të dilni?", [
      { text: "Anulo", style: "cancel" },
      { text: "Dil", style: "destructive", onPress: clearAuth },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Email verification nudge */}
      {user && !user.emailVerified && (
        <TouchableOpacity
          style={styles.emailBanner}
          onPress={() => {
            resendVerification({ email: user.email });
            navigation.navigate("EmailVerification", {
              email: user.email,
              modal: true,
            });
          }}
        >
          <Text style={styles.emailBannerText}>
            Ju lutem verifikoni email-in tuaj. Klikoni këtu →
          </Text>
        </TouchableOpacity>
      )}
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <View style={styles.profileContainer}>
          <Image
            source={{
              uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuB8tfiUNnRlfLgDQhRIVEdu4i8GkbeJFuGurTvV3JlKCeCBQUXZKmxxj6yu7wVHtgmFkIj5aiYWGyk8OYwP8lc8Vr4dLtLKR1olnSljsjJ5JOGFLcabpx1acN7zMX8aM13vR4d9F3QubquGZ63b1WyIJUbZgQ9T2zrtAUOF93uEpN3_wllmRweUl4sCzbIHxwJx_2J-YBLKk3yW4rodsIF89NsTYOEfjzfxeEtSD5LXSWw0XsmE-0n2FUxBCzjr5kAIRBVF2kV7eww",
            }}
            style={styles.profileImage}
          />
        </View>
        <Text style={styles.greeting}>
          Përshëndetje, {user?.fullName.split(" ")[0]}
        </Text>
        <View style={styles.notificationContainer}>
          {/* <TouchableOpacity style={styles.notificationButton}>
            <MaterialCommunityIcons
              name="bell-outline"
              size={24}
              color="#fff"
            />
            <View style={styles.notificationBadge}>
              <View style={styles.notificationPing} />
            </View>
          </TouchableOpacity> */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <MaterialCommunityIcons name="logout" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Digital NFC Card — Coming Soon Banner */}
        <ImageBackground
          source={require("../../../assets/logo_dark.png")}
          style={styles.digitalCard}
          imageStyle={styles.digitalCardBgImage}
          resizeMode="contain"
        >
          <View style={styles.digitalCardTopRow}>
            <View style={styles.digitalCardChip}>
              <MaterialCommunityIcons
                name="integrated-circuit-chip"
                size={28}
                color="#f0c060"
              />
            </View>
            <View style={styles.digitalCardTopRight}>
              <MaterialCommunityIcons
                name="nfc"
                size={26}
                color="rgba(255,255,255,0.6)"
              />
              <View style={styles.comingSoonPill}>
                <MaterialCommunityIcons
                  name="clock-outline"
                  size={12}
                  color="#007AFF"
                />
                <Text style={styles.comingSoonPillText}>Së shpejti</Text>
              </View>
            </View>
          </View>
          <View style={styles.digitalCardMiddleRow}>
            <Text style={styles.digitalCardLabel}>Hyrja me NFC</Text>
            <Text style={styles.digitalCardName}>{user?.fullName ?? ""}</Text>
          </View>
          <View style={styles.digitalCardBottomRow}>
            <MaterialCommunityIcons
              name="elevator"
              size={20}
              color="rgba(255,255,255,0.5)"
            />
          </View>
          <View style={styles.digitalCardOverlay}>
            <MaterialCommunityIcons
              name="lock-outline"
              size={16}
              color="rgba(255,255,255,0.6)"
            />
            <Text style={styles.digitalCardOverlayText}>
              Kjo veçori do të jetë e disponueshme së shpejti
            </Text>
          </View>
        </ImageBackground>

        {/* Payment Status Card — residents only, when a fee is due soon or overdue */}
        {urgentFee && (
          <TouchableOpacity
            style={[
              styles.statusCard,
              isOverdue(urgentFee.endDate) && styles.statusCardOverdue,
            ]}
            onPress={() => navigation.navigate("Payments")}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.dueText,
                isOverdue(urgentFee.endDate) && styles.dueTextOverdue,
              ]}
            >
              {getDueLabel(urgentFee.endDate)}
            </Text>
            <View style={styles.statusCardContent}>
              <View style={styles.statusCardInfo}>
                <Text style={styles.amountText}>
                  €{totalOwed.toFixed(2)}
                  {alertFees.length > 1 ? ` (${alertFees.length} fatura)` : ""}
                </Text>
                <Text style={styles.maintenanceText}>
                  {urgentFee.planType === "MONTHLY"
                    ? "Mirëmbajtja Mujore"
                    : "Mirëmbajtja Vjetore"}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={28}
                color={"#007AFF"}
              />
            </View>
          </TouchableOpacity>
        )}

        {/* Quick Action Bar */}
        <View style={styles.quickActionsGrid}>
          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => navigation.navigate("Issues")}
          >
            <View style={styles.quickActionIconContainer}>
              <MaterialCommunityIcons
                name="bullhorn"
                size={24}
                color="#137fec"
              />
            </View>
            <Text style={styles.quickActionText}>Raporto një Problem</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickActionCard}
            onPress={() => navigation.navigate("Funds")}
          >
            <View style={styles.quickActionIconContainer}>
              <MaterialCommunityIcons
                name="chart-line"
                size={24}
                color="#137fec"
              />
            </View>
            <Text style={styles.quickActionText}>Shiko Fondet</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Issues Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Problemet e Fundit</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Issues")}>
            <Text style={styles.seeAllText}>Shiko të Gjitha</Text>
          </TouchableOpacity>
        </View>

        {recentIssues.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="check-circle-outline"
              size={40}
              color="#374151"
            />
            <Text style={styles.emptyStateTitle}>Asnjë Problem</Text>
            <Text style={styles.emptyStateText}>
              Nuk ka probleme të raportuara aktualisht.
            </Text>
          </View>
        ) : (
          <View style={styles.issuesList}>
            {recentIssues.map((issue, index) => (
              <TouchableOpacity
                key={issue.id}
                style={[
                  styles.issueItem,
                  index === recentIssues.length - 1 && styles.issueItemLast,
                ]}
                onPress={() => navigation.navigate("Issues")}
                activeOpacity={0.7}
              >
                <View style={styles.issueLeft}>
                  <View
                    style={[
                      styles.issueStatusDot,
                      { backgroundColor: issueStatusColors[issue.status] },
                    ]}
                  />
                  <View style={styles.issueTextContainer}>
                    <Text style={styles.issueTitle} numberOfLines={1}>
                      {issue.title}
                    </Text>
                    <Text style={styles.issueMeta} numberOfLines={1}>
                      {[
                        issue.building?.name,
                        formatDateShort(issue.createdAt),
                      ].join(" · ")}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.issueBadge,
                    {
                      backgroundColor: `${issueStatusColors[issue.status]}20`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.issueBadgeText,
                      { color: issueStatusColors[issue.status] },
                    ]}
                  >
                    {issueStatusMap[issue.status]}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Announcements Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Njoftimet e Ndërtesës</Text>
          {isAdmin && (
            <TouchableOpacity
              onPress={() => navigation.navigate("Announcements")}
            >
              <Text style={styles.seeAllText}>Shiko të Gjitha</Text>
            </TouchableOpacity>
          )}
        </View>

        {recentAnnouncements.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons
              name="bullhorn-outline"
              size={40}
              color="#374151"
            />
            <Text style={styles.emptyStateTitle}>Asnjë Njoftim</Text>
            <Text style={styles.emptyStateText}>
              Nuk ka njoftime të reja për ndërtesën tuaj.
            </Text>
          </View>
        ) : (
          <View style={styles.announcementsList}>
            {recentAnnouncements.map((announcement) => (
              <TouchableOpacity
                key={announcement.id}
                style={styles.announcementItem}
                onPress={() =>
                  Alert.alert(announcement.title, announcement.content)
                }
              >
                <View style={styles.announcementContent}>
                  <View
                    style={[
                      styles.announcementIconContainer,
                      {
                        backgroundColor: `${getAnnouncementTypeColor(announcement.type)}20`,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={
                        getAnnouncementTypeIcon(
                          announcement.type,
                        ) as keyof typeof MaterialCommunityIcons.glyphMap
                      }
                      size={24}
                      color={getAnnouncementTypeColor(announcement.type)}
                    />
                  </View>
                  <View style={styles.announcementTextContainer}>
                    <Text style={styles.announcementTitle}>
                      {announcement.title}
                    </Text>
                    <Text
                      style={styles.announcementDescription}
                      numberOfLines={2}
                    >
                      {announcement.content}
                    </Text>
                  </View>
                </View>
                <Text style={styles.announcementTime}>
                  {formatDateShort(announcement.createdAt)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Bottom spacing for navigation */}
        <View style={styles.bottomSpacer} />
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: "#101922",
  },
  profileContainer: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  greeting: {
    flex: 1,
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
    marginLeft: 8,
  },
  notificationContainer: {
    width: 48,
    height: 48,
    justifyContent: "space-between",
    display: "flex",
    flexDirection: "row",
  },
  notificationButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  logoutButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#FF3B30",
    alignItems: "center",
    justifyContent: "center",
  },
  notificationPing: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FF3B30",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  statusCard: {
    marginTop: 16,
    backgroundColor: "#192633",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusCardOverdue: {
    borderWidth: 1,
    borderColor: "#FF3B30",
  },
  dueText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF9500",
    marginBottom: 8,
  },
  dueTextOverdue: {
    color: "#FF3B30",
  },
  statusCardContent: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  statusCardInfo: {
    flex: 1,
  },
  amountText: {
    fontSize: 16,
    color: "#92adc9",
    marginBottom: 4,
  },
  maintenanceText: {
    fontSize: 16,
    color: "#92adc9",
  },
  payNowButton: {
    backgroundColor: "#137fec",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 84,
    alignItems: "center",
  },
  payNowText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "500",
  },
  quickActionsGrid: {
    flexDirection: "row",
    gap: 16,
    marginTop: 24,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: "#192633",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  quickActionIconContainer: {
    minWidth: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(19, 127, 236, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#ffffff",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 32,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
  },
  seeAllText: {
    fontSize: 14,
    color: "#137fec",
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
    backgroundColor: "#192633",
    borderRadius: 12,
    gap: 8,
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#6B7280",
  },
  emptyStateText: {
    fontSize: 13,
    color: "#4B5563",
    textAlign: "center",
    paddingHorizontal: 24,
  },
  issuesList: {
    backgroundColor: "#192633",
    borderRadius: 12,
    overflow: "hidden",
  },
  issueItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.05)",
  },
  issueItemLast: {
    borderBottomWidth: 0,
  },
  issueLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
    marginRight: 12,
  },
  issueStatusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  issueTextContainer: {
    flex: 1,
  },
  issueTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: "#ffffff",
    marginBottom: 3,
  },
  issueMeta: {
    fontSize: 12,
    color: "#6B7280",
  },
  issueBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    flexShrink: 0,
  },
  issueBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  announcementsList: {
    gap: 4,
  },
  announcementItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 72,
    paddingVertical: 8,
  },
  announcementContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 16,
  },
  announcementIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  announcementTextContainer: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#ffffff",
    marginBottom: 4,
  },
  announcementDescription: {
    fontSize: 14,
    color: "#92adc9",
    lineHeight: 20,
  },
  announcementTime: {
    fontSize: 14,
    color: "#92adc9",
    marginLeft: 24,
  },
  bottomSpacer: {
    height: 96,
  },
  emailBanner: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  emailBannerText: {
    color: "#1C1C1E",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  digitalCardBgImage: {
    opacity: 0.5,
    width: "160%",
    height: "180%",
    alignSelf: "center",
    position: "absolute",
    top: -40,
  },
  digitalCard: {
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    backgroundColor: "#202449",
    overflow: "hidden",
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  digitalCardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  digitalCardTopRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  digitalCardChip: {
    width: 44,
    height: 34,
    borderRadius: 6,
    backgroundColor: "rgba(240,192,96,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  comingSoonPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(0,122,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(0,122,255,0.3)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  comingSoonPillText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#007AFF",
    letterSpacing: 0.3,
  },
  digitalCardMiddleRow: {
    paddingVertical: 4,
  },
  digitalCardNumber: {
    fontSize: 18,
    fontWeight: "600",
    color: "rgba(255,255,255,0.5)",
    letterSpacing: 4,
  },
  digitalCardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  digitalCardLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.5)",
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 2,
  },
  digitalCardName: {
    fontSize: 15,
    fontWeight: "700",
    color: "rgba(255,255,255,0.85)",
  },
  digitalCardOverlay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    paddingTop: 12,
    marginTop: 4,
  },
  digitalCardSubtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    fontWeight: "500",
    marginLeft: 6,
  },
  digitalCardOverlayText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    flex: 1,
  },
});

export default HomeScreen;
