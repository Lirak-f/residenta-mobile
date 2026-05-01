import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  updateIssueStatusSchema,
  UpdateIssueStatusInput,
} from "../../schemas/issueSchemas";
import {
  useIssue,
  useUpdateIssueStatus,
  useDeleteIssue,
} from "../../api/issuesHooks";
import { useAuthStore } from "../../store/authStore";
import {
  issueStatusMap,
  issueStatusColors,
  getAvailableStatuses,
} from "../../utils/issueHelpers";
import { PickerField } from "../../components/PickerField";
import { getApiError } from "../../utils/errorHelpers";

type IssueDetailScreenRouteProp = RouteProp<
  { IssueDetail: { issueId: string } },
  "IssueDetail"
>;

const IssueDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<IssueDetailScreenRouteProp>();
  const { issueId } = route.params;

  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  const { data: issue, isLoading, error } = useIssue(issueId);
  const { mutate: updateStatus, isPending: isUpdating } =
    useUpdateIssueStatus();
  const { mutate: deleteIssue, isPending: isDeleting } = useDeleteIssue();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateIssueStatusInput>({
    resolver: zodResolver(updateIssueStatusSchema),
    mode: "onBlur",
    defaultValues: {
      status: "NEW",
    },
  });

  // Reset form when issue data loads
  useEffect(() => {
    if (issue) {
      const availableStatuses = getAvailableStatuses(issue.status);
      reset({
        status:
          availableStatuses.length > 0 ? availableStatuses[0] : issue.status,
      });
    }
  }, [issue, reset]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const months = [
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
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${day} ${month}, ${year} - ${hours}:${minutes}`;
  };

  const handleStatusUpdate = (data: UpdateIssueStatusInput) => {
    if (!issue) return;

    updateStatus(
      { issueId: issue.id, status: data.status },
      {
        onSuccess: () => {
          Alert.alert("Sukses", "Statusi u përditësua me sukses!");
        },
        onError: (error: unknown) => {
          Alert.alert(
            "Gabim",
            getApiError(error, "Diçka shkoi keq. Ju lutem provoni përsëri."),
          );
        },
      },
    );
  };

  const handleDelete = () => {
    if (!issue) return;

    Alert.alert(
      "Konfirmo Fshirjen",
      "A jeni të sigurt që doni të fshini këtë problem? Ky veprim nuk mund të zhbëhet.",
      [
        {
          text: "Anulo",
          style: "cancel",
        },
        {
          text: "Fshij",
          style: "destructive",
          onPress: () => {
            deleteIssue(issue.id, {
              onSuccess: () => {
                Alert.alert("Sukses", "Problemi u fshi me sukses!", [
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
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Duke ngarkuar...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !issue) {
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
          <Text style={styles.headerTitle}>Detajet e Problemit</Text>
          <View style={styles.iconButton} />
        </View>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons
            name="alert-circle"
            size={48}
            color="#FF3B30"
          />
          <Text style={styles.errorText}>
            {getApiError(error, "Problemi nuk u gjet")}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const isCreator = user?.id === issue.createdById;
  const canDelete =
    (isAdmin || isCreator) &&
    issue.status !== "RESOLVED" &&
    issue.status !== "REJECTED";
  const availableStatuses = getAvailableStatuses(issue.status);
  const canUpdateStatus =
    ((isAdmin && availableStatuses.length > 0) || isCreator) &&
    issue.status !== "RESOLVED" &&
    issue.status !== "REJECTED";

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
        <Text style={styles.headerTitle}>Detajet e Problemit</Text>
        {canDelete ? (
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="#FF3B30" />
            ) : (
              <MaterialCommunityIcons name="delete" size={24} color="#FF3B30" />
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.iconButton} />
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Issue Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.title}>{issue.title}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: `${issueStatusColors[issue.status]}33` },
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  { color: issueStatusColors[issue.status] },
                ]}
              >
                {issueStatusMap[issue.status]}
              </Text>
            </View>
          </View>
          <Text style={styles.issueId}>ID: {issue.id.slice(0, 12)}</Text>
        </View>

        {/* Issue Details */}
        <View style={styles.section}>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="office-building"
              size={20}
              color="#9CA3AF"
            />
            <Text style={styles.detailLabel}>Ndërtesa:</Text>
            <Text style={styles.detailValue}>
              {issue.building?.name || "N/A"}
            </Text>
          </View>

          {issue.apartmentNumber && (
            <View style={styles.detailRow}>
              <MaterialCommunityIcons name="door" size={20} color="#9CA3AF" />
              <Text style={styles.detailLabel}>Apartamenti:</Text>
              <Text style={styles.detailValue}>{issue.apartmentNumber}</Text>
            </View>
          )}

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="account" size={20} color="#9CA3AF" />
            <Text style={styles.detailLabel}>Raportuar nga:</Text>
            <Text style={styles.detailValue}>
              {issue.createdBy?.fullName || "N/A"}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={20}
              color="#9CA3AF"
            />
            <Text style={styles.detailLabel}>Krijuar:</Text>
            <Text style={styles.detailValue}>
              {formatDate(issue.createdAt)}
            </Text>
          </View>

          {issue.updatedAt !== issue.createdAt && (
            <View style={styles.detailRow}>
              <MaterialCommunityIcons name="update" size={20} color="#9CA3AF" />
              <Text style={styles.detailLabel}>Përditësuar:</Text>
              <Text style={styles.detailValue}>
                {formatDate(issue.updatedAt)}
              </Text>
            </View>
          )}
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Përshkrimi</Text>
          <View style={styles.descriptionBox}>
            <Text style={styles.descriptionText}>{issue.description}</Text>
          </View>
        </View>

        {/* Status Update */}
        {canUpdateStatus && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Përditëso Statusin</Text>
            <Controller
              control={control}
              name="status"
              render={({ field: { onChange, value } }) => (
                <PickerField
                  label="Statusi i zgjedhur"
                  value={value}
                  onChange={onChange}
                  options={availableStatuses
                    .filter(
                      (status) =>
                        isAdmin ||
                        (status !== "ACCEPTED" &&
                          status !== "AWAITING_FUNDING"),
                    )
                    .map((status) => ({
                      label: issueStatusMap[status],
                      value: status,
                    }))}
                  placeholder="Zgjidh statusin e ri"
                  error={errors.status?.message}
                  required={true}
                />
              )}
            />

            <TouchableOpacity
              style={[
                styles.updateButton,
                isUpdating && styles.updateButtonDisabled,
              ]}
              onPress={handleSubmit(handleStatusUpdate)}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={20}
                    color="#fff"
                  />
                  <Text style={styles.updateButtonText}>
                    Përditëso Statusin
                  </Text>
                </>
              )}
            </TouchableOpacity>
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
  header: {
    padding: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(156, 163, 175, 0.2)",
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  issueId: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  section: {
    padding: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(156, 163, 175, 0.2)",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 4,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: "#9CA3AF",
    minWidth: 100,
  },
  detailValue: {
    flex: 1,
    fontSize: 14,
    color: "#ffffff",
  },
  descriptionBox: {
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
    padding: 16,
  },
  descriptionText: {
    fontSize: 15,
    color: "#E5E7EB",
    lineHeight: 22,
  },
  updateButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  updateButtonDisabled: {
    opacity: 0.6,
  },
  cancelButton: {
    backgroundColor: "#FF3B30",
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  infoBox: {
    margin: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(156, 163, 175, 0.1)",
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: "#9CA3AF",
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#9CA3AF",
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#FF3B30",
    textAlign: "center",
  },
});

export default IssueDetailScreen;
