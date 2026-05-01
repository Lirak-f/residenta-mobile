import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  useRecordPayment,
  useAdminUpdateResidentPlan,
} from "../../api/paymentsHooks";
import { formatEUR } from "../../utils/currencyHelpers";
import { PlanType, ResidentWithFees } from "../../types";
import { getApiError } from "../../utils/errorHelpers";

const RecordPaymentScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { resident } = route.params as { resident: ResidentWithFees };

  const [amount, setAmount] = useState(
    resident.currentFee?.amount.toString() || "0",
  );
  const [description, setDescription] = useState("");
  const [currentPlanType, setCurrentPlanType] = useState<PlanType>(
    resident.activeSubscription?.planType ?? "MONTHLY",
  );

  const recordPayment = useRecordPayment();
  const updateResidentPlan = useAdminUpdateResidentPlan();

  const handlePlanChange = (planType: PlanType) => {
    if (planType === currentPlanType) return;

    Alert.alert(
      "Ndrysho Planin",
      `Ndrysho planin e ${resident.residentAssignment.user.fullName} në ${planType === "MONTHLY" ? "Mujor" : "Vjetor"}?`,
      [
        { text: "Anulo", style: "cancel" },
        {
          text: "Konfirmo",
          onPress: () => {
            updateResidentPlan.mutate(
              {
                residentAssignmentId: resident.residentAssignment.id,
                planType,
              },
              {
                onSuccess: () => {
                  setCurrentPlanType(planType);
                  Alert.alert("Sukses", "Plani u ndryshua me sukses");
                },
                onError: (error: unknown) => {
                  Alert.alert(
                    "Gabim",
                    getApiError(error, "Dështoi ndryshimi i planit"),
                  );
                },
              },
            );
          },
        },
      ],
    );
  };

  const handleSubmit = () => {
    if (!resident.currentFee) {
      Alert.alert("Gabim", "Nuk ka tarifë aktuale për këtë banor");
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert("Gabim", "Shuma duhet të jetë më e madhe se 0");
      return;
    }

    Alert.alert(
      "Konfirmo Pagesën",
      `Shëno pagesën ${formatEUR(numAmount)} për Apartamentin ${resident.residentAssignment.apartmentNumber}?`,
      [
        { text: "Anulo", style: "cancel" },
        {
          text: "Konfirmo",
          onPress: () => {
            recordPayment.mutate(
              {
                feeId: resident.currentFee!.id,
                description: description || undefined,
              },
              {
                onSuccess: () => {
                  Alert.alert("Sukses", "Pagesa u shënua me sukses", [
                    { text: "OK", onPress: () => navigation.goBack() },
                  ]);
                },
                onError: (error: unknown) => {
                  Alert.alert(
                    "Gabim",
                    getApiError(error, "Dështoi regjistrimi i pagesës"),
                  );
                },
              },
            );
          },
        },
      ],
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("sq-AL", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="chevron-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Regjistro Pagesën</Text>
        <View style={styles.placeholderButton} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Resident Info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Informacioni i Banorët</Text>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Apartamenti:</Text>
            <Text style={styles.value}>
              {resident.residentAssignment.apartmentNumber}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.label}>Emri:</Text>
            <Text style={styles.value}>
              {resident.residentAssignment.user.fullName}
            </Text>
          </View>

          {/* Plan Type Toggle */}
          <View style={styles.planToggleSection}>
            <Text style={styles.label}>Plani:</Text>
            {updateResidentPlan.isPending ? (
              <ActivityIndicator size="small" color="#007AFF" />
            ) : (
              <View style={styles.planToggle}>
                <TouchableOpacity
                  style={[
                    styles.planOption,
                    currentPlanType === "MONTHLY" && styles.planOptionActive,
                  ]}
                  onPress={() => handlePlanChange("MONTHLY")}
                >
                  <Text
                    style={[
                      styles.planOptionText,
                      currentPlanType === "MONTHLY" &&
                        styles.planOptionTextActive,
                    ]}
                  >
                    Mujor
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.planOption,
                    currentPlanType === "YEARLY" && styles.planOptionActive,
                  ]}
                  onPress={() => handlePlanChange("YEARLY")}
                >
                  <Text
                    style={[
                      styles.planOptionText,
                      currentPlanType === "YEARLY" &&
                        styles.planOptionTextActive,
                    ]}
                  >
                    Vjetor
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Current Fee */}
        {resident.currentFee && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Tarifa Aktuale</Text>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Periudha:</Text>
              <Text style={styles.value}>
                {formatDate(resident.currentFee.startDate)} -{" "}
                {formatDate(resident.currentFee.endDate)}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Shuma:</Text>
              <Text style={styles.valueHighlight}>
                {formatEUR(resident.currentFee.amount)}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Statusi:</Text>
              <View
                style={[
                  styles.statusBadge,
                  resident.currentFee.status === "PAID" && styles.statusPaid,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    resident.currentFee.status === "PAID" &&
                      styles.statusTextPaid,
                  ]}
                >
                  {resident.currentFee.status === "PAID"
                    ? "Paguar"
                    : "Papaguar"}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Payment Form */}
        {resident.currentFee?.status === "UNPAID" && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Detajet e Pagesës</Text>

            <Text style={styles.inputLabel}>Shuma e Paguar (€)</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor="#667085"
            />

            <Text style={styles.inputLabel}>Shënim (opsionale)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Shto shënim..."
              placeholderTextColor="#667085"
              multiline
              numberOfLines={3}
            />

            <TouchableOpacity
              style={[
                styles.submitButton,
                recordPayment.isPending && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={recordPayment.isPending}
            >
              {recordPayment.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={20}
                    color="#fff"
                  />
                  <Text style={styles.submitButtonText}>Konfirmo Pagesën</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Payment History */}
        {resident.feeHistory && resident.feeHistory.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Historiku i Pagesave</Text>
            {resident.feeHistory.map((fee) => (
              <View key={fee.id} style={styles.historyItem}>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyPeriod}>
                    {formatDate(fee.startDate)} - {formatDate(fee.endDate)}
                  </Text>
                  <Text style={styles.historyAmount}>
                    {formatEUR(fee.amount)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    fee.status === "PAID" && styles.statusPaid,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      fee.status === "PAID" && styles.statusTextPaid,
                    ]}
                  >
                    {fee.status === "PAID" ? "Paguar" : "Papaguar"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101922",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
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
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: "#1C2936",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: "#92adc9",
  },
  value: {
    fontSize: 14,
    color: "#ffffff",
    fontWeight: "500",
  },
  valueHighlight: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "bold",
  },
  planToggleSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  planToggle: {
    flexDirection: "row",
    backgroundColor: "#101922",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#30363D",
    overflow: "hidden",
  },
  planOption: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  planOptionActive: {
    backgroundColor: "#007AFF",
  },
  planOptionText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#92adc9",
  },
  planOptionTextActive: {
    color: "#ffffff",
  },
  statusBadge: {
    backgroundColor: "rgba(255, 149, 0, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPaid: {
    backgroundColor: "rgba(52, 199, 89, 0.2)",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#FF9500",
  },
  statusTextPaid: {
    color: "#34C759",
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#ffffff",
    marginBottom: 8,
    marginTop: 8,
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
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#34C759",
    paddingVertical: 14,
    borderRadius: 8,
    marginTop: 16,
  },
  submitButtonDisabled: {
    backgroundColor: "#92adc9",
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  historyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#30363D",
  },
  historyInfo: {
    flex: 1,
  },
  historyPeriod: {
    fontSize: 13,
    color: "#92adc9",
    marginBottom: 4,
  },
  historyAmount: {
    fontSize: 15,
    color: "#ffffff",
    fontWeight: "500",
  },
});

export default RecordPaymentScreen;
