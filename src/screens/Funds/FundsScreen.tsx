import React, { useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import Svg, { Path } from "react-native-svg";
import { useAuthStore } from "../../store/authStore";
import { FundsStackParamList } from "../../navigation/FundsNavigator";
import {
  useFundSummary,
  useFundTransactions,
  useDeleteTransaction,
} from "../../api/fundsHooks";
import { formatEUR } from "../../utils/currencyHelpers";
import { formatTransactionCategory } from "../../utils/fundHelpers";

type FundsScreenNavigationProp = NativeStackNavigationProp<
  FundsStackParamList,
  "FundsList"
>;

const FundsScreen = () => {
  const navigation = useNavigation<FundsScreenNavigationProp>();
  const { user } = useAuthStore();
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const deleteTransaction = useDeleteTransaction();

  // Hide navigator header to show only custom topBar
  React.useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  // Get user's first building
  const buildingId =
    user?.administratedBuildings?.[0]?.id ||
    user?.residentAssignments?.[0]?.buildingId;

  // Use a wide date range to fetch all-time data
  const allTimeStart = "2000-01-01T00:00:00.000Z";
  const allTimeEnd = new Date(
    new Date().getFullYear() + 10,
    0,
    1,
  ).toISOString();

  const {
    data: summary,
    isLoading: summaryLoading,
    refetch: refetchSummary,
  } = useFundSummary(buildingId || "", allTimeStart, allTimeEnd);

  const {
    data: transactions,
    isLoading: transactionsLoading,
    refetch: refetchTransactions,
  } = useFundTransactions(buildingId || "", {
    startDate: allTimeStart,
    endDate: allTimeEnd,
  });

  const isLoading = summaryLoading || transactionsLoading;
  const isRefreshing = false;

  // Calculate expense breakdown by category
  const expensesByCategory = useMemo(() => {
    if (!transactions || transactions.length === 0) return [];

    const expenses = transactions.filter((t) => t.type === "EXPENSE_OUT");
    const breakdown: Record<string, number> = {};

    expenses.forEach((expense) => {
      const category = expense.category || "OTHER";
      breakdown[category] = (breakdown[category] || 0) + Number(expense.amount);
    });

    return Object.entries(breakdown)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const totalExpenses = useMemo(
    () => expensesByCategory.reduce((sum, item) => sum + item.amount, 0),
    [expensesByCategory],
  );

  const handleRefresh = () => {
    refetchSummary();
    refetchTransactions();
  };

  const chartColors = [
    "#3B82F6",
    "#EF4444",
    "#10B981",
    "#F59E0B",
    "#8B5CF6",
    "#EC4899",
  ];

  const categoryLabels: Record<string, string> = {
    MAINTENANCE: "Mirëmbajtje",
    UTILITIES: "Shërbime",
    CLEANING: "Pastrimi",
    SECURITY: "Sigurimi",
    OTHER: "Të tjera",
  };

  // Donut chart: slices = expenses by category, center = balance
  const renderDonutChart = () => {
    const balance = summary?.balance ?? 0;
    if (expensesByCategory.length === 0) return null;

    let cumulativeOffset = 0;

    return (
      <View style={styles.chartContainer}>
        <View style={styles.donutChart}>
          <Svg width={160} height={160} viewBox="0 0 36 36">
            {expensesByCategory.map((item, index) => {
              const percentage = item.amount / totalExpenses;
              const strokeLength = percentage * 100;
              const path = (
                <Path
                  key={index}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke={chartColors[index % chartColors.length]}
                  strokeWidth="3"
                  strokeDasharray={`${strokeLength}, 100`}
                  strokeDashoffset={-cumulativeOffset}
                />
              );
              cumulativeOffset += strokeLength;
              return path;
            })}
          </Svg>
          <View style={styles.chartCenter}>
            <Text style={styles.chartCenterLabel}>Bilanci</Text>
            <Text style={styles.chartCenterAmount}>{formatEUR(balance)}</Text>
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legendGrid}>
          {expensesByCategory.map((item, index) => (
            <View key={item.category} style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: chartColors[index % chartColors.length] },
                ]}
              />
              <Text style={styles.legendLabel} numberOfLines={1}>
                {categoryLabels[item.category] || item.category}
              </Text>
              <Text style={styles.legendPercentage}>
                {Math.round((item.amount / totalExpenses) * 100)}%
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  if (!buildingId) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons
            name="office-building"
            size={64}
            color="#4B5563"
          />
          <Text style={styles.emptyText}>Nuk keni ndërtesë të caktuar</Text>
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
          <MaterialCommunityIcons name="chevron-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transparenca e Fondeve</Text>
        <View style={styles.placeholderButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#007AFF"
          />
        }
      >
        {/* Fund Summary */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
          </View>
        ) : (
          <>
            {/* Summary Grid */}
            <View style={styles.summaryGrid}>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Të Ardhura Totale</Text>
                <Text style={styles.summaryIncomeAmount}>
                  {formatEUR(summary?.totalIncome || 0)}
                </Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Shpenzime Totale</Text>
                <Text style={styles.summaryExpenseAmount}>
                  {formatEUR(summary?.totalExpenses || 0)}
                </Text>
              </View>
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Bilanci Neto</Text>
                <Text
                  style={[
                    styles.summaryBalanceAmount,
                    (summary?.balance || 0) >= 0
                      ? styles.positiveBalance
                      : styles.negativeBalance,
                  ]}
                >
                  {formatEUR(summary?.balance || 0)}
                </Text>
              </View>
            </View>

            {/* Expense Breakdown Chart */}
            {expensesByCategory.length > 0 && (
              <View style={styles.chartCard}>{renderDonutChart()}</View>
            )}

            {/* Admin Actions */}
            {isAdmin && (
              <View style={styles.adminActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => navigation.navigate("RecurringExpenses")}
                >
                  <Text style={styles.actionButtonText}>
                    Shpenzimet e përsëritura
                  </Text>
                  <MaterialCommunityIcons
                    name="arrow-right"
                    size={20}
                    color="#007AFF"
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* Transactions List */}
            <View style={styles.transactionsSection}>
              <Text style={styles.sectionTitle}>Aktiviteti i Fundit</Text>
              {!transactions || transactions.length === 0 ? (
                <View style={styles.emptyTransactions}>
                  <MaterialCommunityIcons
                    name="file-document-outline"
                    size={48}
                    color="#4B5563"
                  />
                  <Text style={styles.emptyTransactionsText}>
                    Nuk ka transaksione për këtë periudhë
                  </Text>
                </View>
              ) : (
                <View style={styles.transactionsList}>
                  {transactions.map((transaction) => (
                    <View key={transaction.id} style={styles.transactionItem}>
                      <View
                        style={[
                          styles.transactionIconContainer,
                          {
                            backgroundColor:
                              transaction.type === "PAYMENT_IN"
                                ? "#10B98120"
                                : "#EF444420",
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={
                            transaction.type === "PAYMENT_IN"
                              ? "arrow-down-circle"
                              : "arrow-up-circle"
                          }
                          size={24}
                          color={
                            transaction.type === "PAYMENT_IN"
                              ? "#10B981"
                              : "#EF4444"
                          }
                        />
                      </View>
                      <View style={styles.transactionContent}>
                        <Text style={styles.transactionTitle}>
                          {transaction.type === "PAYMENT_IN"
                            ? "Pagesë nga Banori"
                            : transaction.description || "Shpenzim"}
                        </Text>
                        <Text style={styles.transactionDate}>
                          {transaction.occurredAt &&
                            new Date(transaction.occurredAt).toLocaleDateString(
                              "sq-AL",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              },
                            )}
                        </Text>
                      </View>
                      <View style={styles.transactionAmountContainer}>
                        <Text
                          style={[
                            styles.transactionAmount,
                            transaction.type === "PAYMENT_IN"
                              ? styles.incomeText
                              : styles.expenseText,
                          ]}
                        >
                          {transaction.type === "PAYMENT_IN" ? "+" : "-"}
                          {formatEUR(transaction.amount)}
                        </Text>
                        {transaction.category && (
                          <Text
                            style={styles.transactionCategory}
                            numberOfLines={1}
                          >
                            {formatTransactionCategory(transaction.category)}
                          </Text>
                        )}
                      </View>
                      {isAdmin && transaction.type === "EXPENSE_OUT" && (
                        <TouchableOpacity
                          style={styles.deleteButton}
                          onPress={() =>
                            Alert.alert(
                              "Fshi Shpenzimin",
                              `A jeni të sigurt që dëshironi të fshini "${transaction.description || "këtë shpenzim"}"?`,
                              [
                                { text: "Anulo", style: "cancel" },
                                {
                                  text: "Fshi",
                                  style: "destructive",
                                  onPress: () =>
                                    deleteTransaction.mutate(transaction.id),
                                },
                              ],
                            )
                          }
                          disabled={deleteTransaction.isPending}
                        >
                          <MaterialCommunityIcons
                            name="trash-can-outline"
                            size={20}
                            color="#EF4444"
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          </>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Floating Action Button - Admin Only */}
      {isAdmin && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate("CreateExpense")}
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
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  iconButton: {
    width: 40,
    height: 40,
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
    width: 40,
    height: 40,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  emptyText: {
    color: "#9CA3AF",
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 48,
  },
  periodSelectorContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: "#1F2937",
    borderRadius: 8,
    padding: 4,
    gap: 8,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  periodButtonActive: {
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#6B7280",
  },
  periodButtonTextActive: {
    color: "#111827",
    fontWeight: "600",
  },
  summaryGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
    padding: 12,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#6B7280",
    marginBottom: 4,
  },
  summaryIncomeAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#22C55E",
  },
  summaryExpenseAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#EF4444",
  },
  summaryBalanceAmount: {
    fontSize: 18,
    fontWeight: "bold",
  },
  positiveBalance: {
    color: "#22C55E",
  },
  negativeBalance: {
    color: "#EF4444",
  },
  chartCard: {
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 24,
  },
  chartContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  donutChart: {
    width: 160,
    height: 160,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  chartCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  chartCenterLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  chartCenterAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
  },
  legendGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    width: "48%",
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  legendLabel: {
    fontSize: 13,
    color: "#D1D5DB",
    flex: 1,
  },
  legendPercentage: {
    fontSize: 13,
    fontWeight: "600",
    color: "#ffffff",
    marginLeft: 4,
  },
  adminActions: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "#1C2936",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  actionButtonText: {
    color: "#007AFF",
    fontSize: 14,
    fontWeight: "600",
  },
  transactionsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 12,
  },
  transactionsList: {
    gap: 8,
  },
  emptyTransactions: {
    alignItems: "center",
    paddingVertical: 40,
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
  },
  emptyTransactionsText: {
    color: "#9CA3AF",
    fontSize: 14,
    marginTop: 12,
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
    padding: 12,
  },
  transactionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  transactionContent: {
    flex: 1,
    marginLeft: 12,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: "#ffffff",
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: "#6B7280",
  },
  transactionAmountContainer: {
    alignItems: "flex-end",
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  transactionCategory: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  incomeText: {
    color: "#22C55E",
  },
  expenseText: {
    color: "#EF4444",
  },
  bottomSpacer: {
    height: 100,
  },
  deleteButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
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

export default FundsScreen;
