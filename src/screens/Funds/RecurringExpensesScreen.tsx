import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/authStore";
import {
  useRecurringExpenses,
  useDeactivateRecurringExpense,
} from "../../api/fundsHooks";
import { getApiError } from "../../utils/errorHelpers";
import { formatEUR } from "../../utils/currencyHelpers";
import {
  formatTransactionCategory,
  getCategoryIcon,
  getCategoryColor,
} from "../../utils/fundHelpers";

const RecurringExpensesScreen = () => {
  const { user } = useAuthStore();
  const buildingId =
    user?.administratedBuildings?.[0]?.id ||
    user?.residentAssignments?.[0]?.buildingId;

  const {
    data: expenses,
    isLoading,
    refetch,
  } = useRecurringExpenses(buildingId);

  const deactivateMutation = useDeactivateRecurringExpense();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const handleDeactivate = (expenseId: string, expenseName: string) => {
    Alert.alert(
      "Deaktivizo Shpenzimin",
      `A jeni i sigurt që dëshironi të deaktivizoni "${expenseName}"? Shpenzimet ekzistuese nuk do të fshihen, por nuk do të krijohen më shpenzime të reja mujore.`,
      [
        { text: "Anulo", style: "cancel" },
        {
          text: "Deaktivizo",
          style: "destructive",
          onPress: () => {
            deactivateMutation.mutate(
              { buildingId: buildingId!, expenseId },
              {
                onSuccess: () => {
                  Alert.alert("Sukses", "Shpenzimi u deaktivizua me sukses");
                },
                onError: (error: unknown) => {
                  Alert.alert("Gabim", getApiError(error, "Diqka shkoi keq"));
                },
              },
            );
          },
        },
      ],
    );
  };

  if (!buildingId) {
    return (
      <SafeAreaView style={styles.container} edges={["bottom"]}>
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
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      {/* Warning Banner */}
      <View style={styles.warningBanner}>
        <MaterialCommunityIcons name="alert-circle" size={20} color="#F59E0B" />
        <Text style={styles.warningText}>
          Ndryshimet në shpenzimet e përsëritura ndikojnë vetëm në shpenzimet e
          ardhshme, jo në ato ekzistuese.
        </Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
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
          {!expenses || expenses.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="refresh-circle"
                size={64}
                color="#4B5563"
              />
              <Text style={styles.emptyStateTitle}>
                Nuk ka shpenzime të përsëritura
              </Text>
              <Text style={styles.emptyStateSubtitle}>
                Shpenzimet e përsëritura do të shfaqen këtu. Krijoni një
                shpenzim të ri dhe aktivizoni opsionin "Shpenzim i Përsëritur
                Mujor".
              </Text>
            </View>
          ) : (
            expenses.map((expense) => {
              const categoryColor = getCategoryColor(expense.category);
              const categoryIcon = getCategoryIcon(expense.category);

              return (
                <View key={expense.id} style={styles.expenseCard}>
                  <View style={styles.expenseHeader}>
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: `${categoryColor}20` },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={
                          categoryIcon as React.ComponentProps<
                            typeof MaterialCommunityIcons
                          >["name"]
                        }
                        size={24}
                        color={categoryColor}
                      />
                    </View>
                    <View style={styles.expenseInfo}>
                      <Text style={styles.expenseName}>{expense.name}</Text>
                      <Text style={styles.expenseCategory}>
                        {formatTransactionCategory(expense.category)}
                      </Text>
                    </View>
                    <Text style={styles.expenseAmount}>
                      {formatEUR(expense.amount)}
                    </Text>
                  </View>

                  {expense.description && (
                    <Text style={styles.expenseDescription}>
                      {expense.description}
                    </Text>
                  )}

                  <View style={styles.expenseMeta}>
                    <View style={styles.metaItem}>
                      <MaterialCommunityIcons
                        name="calendar-clock"
                        size={14}
                        color="#6B7280"
                      />
                      <Text style={styles.metaText}>
                        {expense.lastGeneratedAt
                          ? `Së fundi: ${new Date(expense.lastGeneratedAt).toLocaleDateString("sq-AL", { month: "short", year: "numeric" })}`
                          : "Nuk është gjeneruar akoma"}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        expense.isActive
                          ? styles.statusBadgeActive
                          : styles.statusBadgeInactive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          expense.isActive
                            ? styles.statusTextActive
                            : styles.statusTextInactive,
                        ]}
                      >
                        {expense.isActive ? "Aktiv" : "Jo Aktiv"}
                      </Text>
                    </View>
                  </View>

                  {expense.isActive && (
                    <TouchableOpacity
                      style={styles.deactivateButton}
                      onPress={() => handleDeactivate(expense.id, expense.name)}
                      disabled={deactivateMutation.isPending}
                    >
                      <MaterialCommunityIcons
                        name="close-circle-outline"
                        size={18}
                        color="#EF4444"
                      />
                      <Text style={styles.deactivateButtonText}>
                        Deaktivizo
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })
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
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#F59E0B20",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F59E0B40",
  },
  warningText: {
    flex: 1,
    color: "#FCD34D",
    fontSize: 13,
    lineHeight: 18,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    textAlign: "center",
  },
  emptyStateSubtitle: {
    color: "#9CA3AF",
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },
  expenseCard: {
    backgroundColor: "#1C2936",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  expenseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  expenseCategory: {
    color: "#9CA3AF",
    fontSize: 13,
  },
  expenseAmount: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  expenseDescription: {
    color: "#D1D5DB",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  expenseMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#374151",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    color: "#6B7280",
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeActive: {
    backgroundColor: "#10B98120",
  },
  statusBadgeInactive: {
    backgroundColor: "#6B728020",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  statusTextActive: {
    color: "#10B981",
  },
  statusTextInactive: {
    color: "#9CA3AF",
  },
  deactivateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    marginTop: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  deactivateButtonText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default RecurringExpensesScreen;
