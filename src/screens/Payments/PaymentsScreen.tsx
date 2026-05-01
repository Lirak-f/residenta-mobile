import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useMyFees } from "../../api/paymentsHooks";
import { useAuthStore } from "../../store/authStore";
import { formatEUR } from "../../utils/currencyHelpers";
import { SubscriptionFee } from "../../types";
import { PaymentsStackParamList } from "../../navigation/PaymentsNavigator";

type NavigationProp = NativeStackNavigationProp<PaymentsStackParamList>;

const PaymentsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuthStore();
  const { data: fees, isLoading, refetch } = useMyFees(false);

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  // Separate unpaid and paid fees
  const unpaidFees = fees?.filter((fee) => fee.status === "UNPAID") || [];
  const paidFees = fees?.filter((fee) => fee.status === "PAID") || [];

  // Calculate total unpaid amount
  const totalUnpaid = unpaidFees.reduce(
    (sum, fee) => sum + Number(fee.amount),
    0,
  );

  // Check if fee is overdue
  const isOverdue = (fee: SubscriptionFee) => {
    return fee.status === "UNPAID" && new Date(fee.endDate) < new Date();
  };

  // Get the most recent unpaid fee
  const currentFee = unpaidFees[0];

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sq-AL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Format fee title
  const formatFeeTitle = (fee: SubscriptionFee) => {
    const planType = fee.planType === "MONTHLY" ? "Mujore" : "Vjetore";
    return `Tarifa ${planType}`;
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="chevron-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pagesat</Text>
        <View style={styles.settingsButton} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} />
          }
        >
          {/* Card Payment Coming Soon Banner */}
          <View style={styles.cardPaymentBanner}>
            <View style={styles.cardPaymentIconWrapper}>
              <MaterialCommunityIcons
                name="credit-card-outline"
                size={28}
                color="#007AFF"
              />
            </View>
            <View style={styles.cardPaymentTextContainer}>
              <Text style={styles.cardPaymentTitle}>Pagesa me Kartë</Text>
              <Text style={styles.cardPaymentSubtitle}>
                Së shpejti i disponueshëm
              </Text>
            </View>
            <View style={styles.comingSoonBadge}>
              <Text style={styles.comingSoonText}>Së shpejti</Text>
            </View>
          </View>

          {/* Current Fee Summary Card */}
          {currentFee && (
            <View style={styles.summaryCardContainer}>
              <View style={styles.summaryCard}>
                <View style={styles.summaryContent}>
                  <View style={styles.amountContainer}>
                    <Text style={styles.totalUnpaidLabel}>
                      Totali i Papaguar:
                    </Text>
                    <Text style={styles.totalUnpaidAmount}>
                      {formatEUR(totalUnpaid)}
                    </Text>
                    <Text style={styles.summaryDueDate}>
                      Skadon më {formatDate(currentFee.endDate)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Section Header */}
          <View style={styles.sectionHeaderContainer}>
            <Text style={styles.sectionHeader}>Historiku i Pagesave</Text>
            {paidFees.length > 0 && (
              <TouchableOpacity
                onPress={() => navigation.navigate("PaymentHistory")}
              >
                <Text style={styles.viewAllButton}>Shiko të gjitha</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Transaction List */}
          {fees && fees.length > 0 ? (
            <View style={styles.transactionList}>
              {fees.map((fee, index) => {
                const overdue = isOverdue(fee);
                return (
                  <View key={fee.id}>
                    <View style={styles.transactionItem}>
                      <View style={styles.transactionContent}>
                        <View
                          style={[
                            styles.transactionIconContainer,
                            fee.status === "PAID"
                              ? styles.paidIcon
                              : overdue
                                ? styles.overdueIcon
                                : styles.unpaidIcon,
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={
                              fee.status === "PAID"
                                ? "check-circle"
                                : overdue
                                  ? "alert-circle"
                                  : "clock-outline"
                            }
                            size={24}
                            color="#fff"
                          />
                        </View>
                        <View style={styles.transactionTextContainer}>
                          <Text style={styles.transactionTitle}>
                            {formatFeeTitle(fee)}
                          </Text>
                          <Text style={styles.transactionDate}>
                            {formatDate(fee.startDate)} -{" "}
                            {formatDate(fee.endDate)}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.transactionAmountContainer}>
                        <Text style={styles.transactionAmount}>
                          {formatEUR(Number(fee.amount))}
                        </Text>
                        <Text
                          style={[
                            styles.transactionStatus,
                            fee.status === "PAID"
                              ? styles.paidStatus
                              : overdue
                                ? styles.overdueStatus
                                : styles.unpaidStatus,
                          ]}
                        >
                          {fee.status === "PAID"
                            ? "Paguar"
                            : overdue
                              ? "Vonuar"
                              : "Papaguar"}
                        </Text>
                      </View>
                    </View>
                    {index < fees.length - 1 && (
                      <View style={styles.dividerContainer}>
                        <View style={styles.divider} />
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="file-document-outline"
                size={64}
                color="#92adc9"
              />
              <Text style={styles.emptyStateText}>Nuk ka pagesa</Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* Admin Dashboard FAB */}
      {isAdmin && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("AdminDashboard")}
        >
          <MaterialCommunityIcons
            name="view-dashboard"
            size={28}
            color="#fff"
          />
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
    backgroundColor: "#101922",
  },
  backButton: {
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
  settingsButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  summaryCardContainer: {
    padding: 16,
  },
  summaryCard: {
    backgroundColor: "#1C2936",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryContent: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    gap: 12,
  },
  amountContainer: {
    alignItems: "center",
    gap: 4,
  },
  summaryAmount: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#ffffff",
  },
  summaryDueDate: {
    fontSize: 16,
    color: "#92adc9",
  },
  statusBadgeContainer: {
    alignItems: "center",
    gap: 8,
  },
  overdueBadge: {
    backgroundColor: "rgba(255, 59, 48, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  overdueBadgeText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#FF3B30",
  },
  feeDescription: {
    fontSize: 16,
    fontWeight: "500",
    color: "#ffffff",
    textAlign: "center",
  },
  feePeriod: {
    fontSize: 14,
    color: "#92adc9",
    textAlign: "center",
  },
  totalUnpaidContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#1C2936",
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
  },
  totalUnpaidLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#ffffff",
  },
  totalUnpaidAmount: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FF3B30",
  },
  sectionHeaderContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
    paddingTop: 16,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
  },
  viewAllButton: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
  },
  transactionList: {
    paddingBottom: 100,
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    minHeight: 72,
    paddingVertical: 8,
  },
  transactionContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 16,
  },
  transactionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  paidIcon: {
    backgroundColor: "#34C759",
  },
  unpaidIcon: {
    backgroundColor: "#FF9500",
  },
  overdueIcon: {
    backgroundColor: "#FF3B30",
  },
  transactionTextContainer: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#ffffff",
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 14,
    color: "#92adc9",
  },
  transactionAmountContainer: {
    alignItems: "flex-end",
  },
  transactionAmount: {
    fontSize: 16,
    color: "#ffffff",
    marginBottom: 4,
  },
  transactionStatus: {
    fontSize: 14,
    fontWeight: "500",
  },
  paidStatus: {
    color: "#34C759",
  },
  unpaidStatus: {
    color: "#FF9500",
  },
  overdueStatus: {
    color: "#FF3B30",
  },
  dividerContainer: {
    paddingHorizontal: 16,
  },
  divider: {
    height: 1,
    backgroundColor: "#30363D",
    marginLeft: 64,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#92adc9",
    marginTop: 16,
  },
  cardPaymentBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 4,
    padding: 16,
    backgroundColor: "#1C2936",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.25)",
    gap: 12,
  },
  cardPaymentIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 122, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardPaymentTextContainer: {
    flex: 1,
    gap: 2,
  },
  cardPaymentTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  cardPaymentSubtitle: {
    fontSize: 13,
    color: "#92adc9",
  },
  comingSoonBadge: {
    backgroundColor: "rgba(0, 122, 255, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0, 122, 255, 0.3)",
  },
  comingSoonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#007AFF",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default PaymentsScreen;
