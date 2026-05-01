import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import {
  useBuildingResidents,
  useSubscriptionPlans,
  useUpdatePlanPrices,
  useInitBuildingSubscriptions,
} from "../../api/paymentsHooks";
import { getApiError } from "../../utils/errorHelpers";
import { formatEUR } from "../../utils/currencyHelpers";
import { useAuthStore } from "../../store/authStore";
import { ResidentWithFees } from "../../types";
import { PaymentsStackParamList } from "../../navigation/PaymentsNavigator";

const AdminPaymentDashboardScreen = () => {
  const navigation = useNavigation<NavigationProp<PaymentsStackParamList>>();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(
    undefined,
  );
  const [showFeeSettingsModal, setShowFeeSettingsModal] = useState(false);

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  // Get user's administered building
  const user = useAuthStore((state) => state.user);
  const buildingId = user?.administratedBuildings?.[0]?.id;

  // Fetch residents and plan prices
  const {
    data: residents,
    isLoading,
    refetch,
  } = useBuildingResidents(buildingId, {
    status: statusFilter,
    month: selectedMonth,
    year: selectedYear,
  });

  const { data: plans } = useSubscriptionPlans(buildingId);
  const updatePlanPrices = useUpdatePlanPrices();
  const initSubscriptions = useInitBuildingSubscriptions();

  const [monthlyFee, setMonthlyFee] = useState("");
  const [yearlyFee, setYearlyFee] = useState("");

  // Update fee inputs when plans load
  React.useEffect(() => {
    if (plans && plans.length > 0) {
      const monthlyPlan = plans.find((p) => p.planType === "MONTHLY");
      const yearlyPlan = plans.find((p) => p.planType === "YEARLY");
      if (monthlyPlan) setMonthlyFee(monthlyPlan.price.toString());
      if (yearlyPlan) setYearlyFee(yearlyPlan.price.toString());
    }
  }, [plans]);

  const filteredResidents = residents?.filter((resident: ResidentWithFees) => {
    if (!searchQuery) return true;
    const apartment = resident.residentAssignment.apartmentNumber || "";
    const name = resident.residentAssignment.user.fullName || "";
    const query = searchQuery.toLowerCase();
    return (
      apartment.toLowerCase().includes(query) ||
      name.toLowerCase().includes(query)
    );
  });

  const handleInitSubscriptions = () => {
    if (!buildingId) return;
    initSubscriptions.mutate(
      { buildingId },
      {
        onSuccess: (result) => {
          Alert.alert(
            "Sukses",
            `Planet u inicializuan. ${result.feesGenerated} tarifa u gjeneruan.`,
          );
          refetch();
        },
        onError: (error: unknown) => {
          Alert.alert(
            "Gabim",
            getApiError(error, "Dështoi inicializimi i abonimeve"),
          );
        },
      },
    );
  };

  const handleSaveFees = () => {
    if (!buildingId) return;

    const monthlyAmount = parseFloat(monthlyFee);
    const yearlyAmount = parseFloat(yearlyFee);

    if (isNaN(monthlyAmount) || monthlyAmount <= 0) {
      Alert.alert("Gabim", "Tarifa mujore duhet të jetë më e madhe se 0");
      return;
    }

    if (isNaN(yearlyAmount) || yearlyAmount <= 0) {
      Alert.alert("Gabim", "Tarifa vjetore duhet të jetë më e madhe se 0");
      return;
    }

    updatePlanPrices.mutate(
      {
        buildingId,
        monthlyPlanPrice: monthlyAmount,
        yearlyPlanPrice: yearlyAmount,
      },
      {
        onSuccess: () => {
          Alert.alert("Sukses", "Tarifat u përditësuan me sukses");
          setShowFeeSettingsModal(false);
          refetch();
        },
        onError: (error: unknown) => {
          Alert.alert(
            "Gabim",
            getApiError(error, "Dështoi përditësimi i tarifave"),
          );
        },
      },
    );
  };

  const handleResidentPress = (resident: ResidentWithFees) => {
    navigation.navigate("RecordPayment", { resident });
  };

  const MONTHS = [
    "Janar",
    "Shkurt",
    "Mars",
    "Prill",
    "Maj",
    "Qershor",
    "Korrik",
    "Gusht",
    "Shtator",
    "Tetor",
    "Nëntor",
    "Dhjetor",
  ];

  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sq-AL", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Calculate statistics
  const totalResidents = residents?.length || 0;
  const totalUnpaid =
    residents?.filter(
      (r: ResidentWithFees) => r.currentFee?.status === "UNPAID",
    ).length || 0;
  const totalPaid =
    residents?.filter((r: ResidentWithFees) => r.currentFee?.status === "PAID")
      .length || 0;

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
        <Text style={styles.headerTitle}>Paneli i Pagesave</Text>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => setShowFeeSettingsModal(true)}
        >
          <MaterialCommunityIcons name="cog" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search and Filter */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons
            name="magnify"
            size={20}
            color="#92adc9"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Kërko me apartament ose emër..."
            placeholderTextColor="#92adc9"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <MaterialCommunityIcons
                name="close-circle"
                size={20}
                color="#92adc9"
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Buttons */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
        >
          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === undefined && styles.filterButtonActive,
            ]}
            onPress={() => setStatusFilter(undefined)}
          >
            <Text
              style={[
                styles.filterButtonText,
                statusFilter === undefined && styles.filterButtonTextActive,
              ]}
            >
              Të gjitha ({totalResidents})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "UNPAID" && styles.filterButtonActive,
            ]}
            onPress={() => setStatusFilter("UNPAID")}
          >
            <Text
              style={[
                styles.filterButtonText,
                statusFilter === "UNPAID" && styles.filterButtonTextActive,
              ]}
            >
              Papaguar ({totalUnpaid})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              statusFilter === "PAID" && styles.filterButtonActive,
            ]}
            onPress={() => setStatusFilter("PAID")}
          >
            <Text
              style={[
                styles.filterButtonText,
                statusFilter === "PAID" && styles.filterButtonTextActive,
              ]}
            >
              Paguar ({totalPaid})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Month / Year Selector */}
      <View style={styles.monthSelectorContainer}>
        <TouchableOpacity
          style={styles.monthArrowButton}
          onPress={handlePrevMonth}
        >
          <MaterialCommunityIcons name="chevron-left" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.monthLabelContainer}>
          <Text style={styles.monthLabel}>
            {MONTHS[selectedMonth - 1]} {selectedYear}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.monthArrowButton}
          onPress={handleNextMonth}
        >
          <MaterialCommunityIcons name="chevron-right" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Missing plans warning banner */}
      {plans && plans.length < 2 && (
        <TouchableOpacity
          style={styles.warningBanner}
          onPress={handleInitSubscriptions}
          disabled={initSubscriptions.isPending}
        >
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={20}
            color="#FF9500"
          />
          <Text style={styles.warningBannerText}>
            Planet e abonimit mungojnë. Trokit për të inicializuar.
          </Text>
          {initSubscriptions.isPending ? (
            <ActivityIndicator size="small" color="#FF9500" />
          ) : (
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color="#FF9500"
            />
          )}
        </TouchableOpacity>
      )}

      {!user || !buildingId ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons
            name="office-building-outline"
            size={64}
            color="#92adc9"
          />
          <Text style={styles.emptyStateText}>
            Nuk keni ndërtesë të caktuar
          </Text>
          <Text style={styles.emptyStateSubtext}>
            Kontaktoni administratorin për t'ju caktuar një ndërtesë
          </Text>
        </View>
      ) : isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {filteredResidents && filteredResidents.length > 0 ? (
            <View style={styles.residentsList}>
              {filteredResidents.map((resident: ResidentWithFees) => (
                <TouchableOpacity
                  key={resident.residentAssignment.id}
                  style={styles.residentCard}
                  onPress={() => handleResidentPress(resident)}
                  activeOpacity={0.7}
                >
                  <View style={styles.residentHeader}>
                    <View style={styles.residentInfo}>
                      <Text style={styles.apartmentNumber}>
                        Apartamenti{" "}
                        {resident.residentAssignment.apartmentNumber}
                      </Text>
                      <Text style={styles.residentName}>
                        {resident.residentAssignment.user.fullName}
                      </Text>
                    </View>
                    {resident.currentFee ? (
                      resident.currentFee.status === "UNPAID" ? (
                        <View style={styles.unpaidBadge}>
                          <Text style={styles.unpaidBadgeText}>Papaguar</Text>
                        </View>
                      ) : (
                        <View style={styles.paidBadge}>
                          <MaterialCommunityIcons
                            name="check-circle"
                            size={16}
                            color="#34C759"
                          />
                          <Text style={styles.paidBadgeText}>Paguar</Text>
                        </View>
                      )
                    ) : (
                      <View style={styles.noFeeBadge}>
                        <Text style={styles.noFeeBadgeText}>Nuk ka tarifë</Text>
                      </View>
                    )}
                  </View>

                  {/* Current Fee Details */}
                  {resident.currentFee && (
                    <View style={styles.feeDetails}>
                      <View style={styles.feeRow}>
                        <Text style={styles.feeLabel}>Tarifa Aktuale:</Text>
                        <Text style={styles.feeAmount}>
                          {formatEUR(resident.currentFee.amount)}
                        </Text>
                      </View>
                      <View style={styles.feeRow}>
                        <Text style={styles.feeLabel}>
                          {resident.currentFee.planType === "MONTHLY"
                            ? "Plan Mujor"
                            : "Plan Vjetor"}
                        </Text>
                        <Text style={styles.feePeriod}>
                          {formatDate(resident.currentFee.startDate)} -{" "}
                          {formatDate(resident.currentFee.endDate)}
                        </Text>
                      </View>
                    </View>
                  )}

                  <View style={styles.cardFooter}>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={20}
                      color="#92adc9"
                    />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="account-group-outline"
                size={64}
                color="#92adc9"
              />
              <Text style={styles.emptyStateText}>Nuk ka banorë</Text>
            </View>
          )}
        </ScrollView>
      )}

      {/* Fee Settings Modal */}
      <Modal
        visible={showFeeSettingsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFeeSettingsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Vendos Tarifat</Text>
              <TouchableOpacity
                onPress={() => setShowFeeSettingsModal(false)}
                style={styles.modalCloseButton}
              >
                <MaterialCommunityIcons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tarifa Mujore (€)</Text>
                <TextInput
                  style={styles.input}
                  value={monthlyFee}
                  onChangeText={setMonthlyFee}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor="#92adc9"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tarifa Vjetore (€)</Text>
                <TextInput
                  style={styles.input}
                  value={yearlyFee}
                  onChangeText={setYearlyFee}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor="#92adc9"
                />
              </View>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveFees}
                disabled={updatePlanPrices.isPending}
              >
                {updatePlanPrices.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Ruaj</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  settingsButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1C2936",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#ffffff",
  },
  filterContainer: {
    flexDirection: "row",
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#1C2936",
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: "#007AFF",
  },
  filterButtonText: {
    fontSize: 14,
    color: "#92adc9",
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#ffffff",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  residentsList: {
    padding: 16,
    paddingBottom: 24,
  },
  residentCard: {
    backgroundColor: "#1C2936",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  residentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  residentInfo: {
    flex: 1,
  },
  apartmentNumber: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 4,
  },
  residentName: {
    fontSize: 14,
    color: "#92adc9",
  },
  unpaidBadge: {
    backgroundColor: "rgba(255, 149, 0, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  unpaidBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FF9500",
  },
  paidBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(52, 199, 89, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  paidBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#34C759",
  },
  noFeeBadge: {
    backgroundColor: "rgba(146, 173, 201, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  noFeeBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#92adc9",
  },
  feeDetails: {
    gap: 8,
  },
  feeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  feeLabel: {
    fontSize: 14,
    color: "#92adc9",
  },
  feeAmount: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
  },
  feePeriod: {
    fontSize: 12,
    color: "#667085",
  },
  cardFooter: {
    alignItems: "flex-end",
    marginTop: 8,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#1C2936",
    borderRadius: 12,
    width: "85%",
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#30363D",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ffffff",
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: "#92adc9",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#101922",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "#30363D",
  },
  saveButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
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
  emptyStateSubtext: {
    fontSize: 14,
    color: "#667085",
    marginTop: 8,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255, 149, 0, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 149, 0, 0.4)",
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
    padding: 12,
  },
  warningBannerText: {
    flex: 1,
    fontSize: 14,
    color: "#FF9500",
    fontWeight: "500",
  },
  monthSelectorContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  monthArrowButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1C2936",
    borderRadius: 18,
  },
  monthLabelContainer: {
    flex: 1,
    alignItems: "center",
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
});

export default AdminPaymentDashboardScreen;
