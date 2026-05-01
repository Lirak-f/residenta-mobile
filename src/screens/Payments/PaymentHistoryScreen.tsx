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
import { useMyFees } from "../../api/paymentsHooks";
import { formatEUR } from "../../utils/currencyHelpers";
import { SubscriptionFee } from "../../types";

const PaymentHistoryScreen = () => {
  const navigation = useNavigation();
  const { data: fees, isLoading } = useMyFees(true); // Include all history

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sq-AL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatFeeTitle = (fee: SubscriptionFee) => {
    const planType = fee.planType === "MONTHLY" ? "Mujore" : "Vjetore";
    return `Tarifa ${planType}`;
  };

  const isOverdue = (fee: SubscriptionFee) => {
    return fee.status === "UNPAID" && new Date(fee.endDate) < new Date();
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
        <Text style={styles.headerTitle}>Historiku i Plotë</Text>
        <View style={styles.placeholderButton} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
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
                          {fee.paidAt && (
                            <Text style={styles.paidDate}>
                              Paguar: {formatDate(fee.paidAt)}
                            </Text>
                          )}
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
  placeholderButton: {
    width: 48,
    height: 48,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  transactionList: {
    paddingBottom: 24,
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    minHeight: 80,
    paddingVertical: 12,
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
    marginBottom: 2,
  },
  paidDate: {
    fontSize: 12,
    color: "#34C759",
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
});

export default PaymentHistoryScreen;
