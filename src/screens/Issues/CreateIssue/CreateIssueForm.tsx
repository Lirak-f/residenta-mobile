import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createIssueSchema,
  CreateIssueInput,
} from "../../../schemas/issueSchemas";
import { useCreateIssue } from "../../../api/issuesHooks";
import { UserAssignment } from "@/types";
import { getApiError } from "../../../utils/errorHelpers";
import { PickerField } from "../../../components/PickerField";

export const CreateIssueForm = ({
  assignments,
}: {
  assignments: UserAssignment[];
}) => {
  const navigation = useNavigation();
  const { mutate: createIssue, isPending } = useCreateIssue();

  // Get unique buildings from assignments
  const buildings = assignments.reduce(
    (acc, assignment) => {
      const building = assignment.building;
      if (!acc.find((b) => b.id === building.id)) {
        acc.push(building);
      }
      return acc;
    },
    [] as (typeof assignments)[0]["building"][],
  );

  const buildingId = assignments[0]?.buildingId || "";

  // Apartment numbers only apply to residents (admins have null apartmentNumber)
  const apartmentNumbers = buildingId
    ? assignments.filter(
        (a) => a.buildingId === buildingId && a.apartmentNumber !== null,
      )
    : [];

  const apartmentNumber = assignments[0]?.apartmentNumber ?? undefined;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateIssueInput>({
    resolver: zodResolver(createIssueSchema),
    mode: "onBlur",
    defaultValues: {
      title: "",
      notes: "",
      buildingId: buildingId,
      apartmentNumber: apartmentNumber,
      isAnonymous: false,
    },
  });

  const onSubmit = (data: CreateIssueInput) => {
    createIssue(data, {
      onSuccess: () => {
        Alert.alert("Sukses", "Problemi u raportua me sukses!", [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ]);
      },
      onError: (error: unknown) => {
        Alert.alert(
          "Gabim",
          getApiError(error, "Diçka shkoi keq. Ju lutem provoni përsëri."),
        );
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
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
          <Text style={styles.headerTitle}>Raporto Problem</Text>
          <View style={styles.iconButton} />
        </View>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            {/* Building Selector - Show only if multiple buildings */}
            {buildings.length > 1 && (
              <Controller
                control={control}
                name="buildingId"
                render={({ field: { onChange, value } }) => (
                  <PickerField
                    label="Ndërtesa"
                    value={value}
                    onChange={onChange}
                    options={buildings.map((building) => ({
                      label: building.name,
                      value: building.id,
                    }))}
                    placeholder="Zgjidhni Ndërtesën"
                    error={errors.buildingId?.message}
                    required
                  />
                )}
              />
            )}

            {/* Apartment Number Selector - Show only if multiple apartments */}
            {apartmentNumbers.length > 1 && buildingId && (
              <Controller
                control={control}
                name="apartmentNumber"
                render={({ field: { onChange, value } }) => (
                  <PickerField
                    label="Apartamenti (Opsionale)"
                    value={value || ""}
                    onChange={onChange}
                    options={apartmentNumbers.map((assignment) => ({
                      label: assignment.apartmentNumber ?? "",
                      value: assignment.apartmentNumber ?? "",
                    }))}
                    placeholder="Zgjidhni Apartamentin"
                  />
                )}
              />
            )}

            {/* Title Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Titulli <Text style={styles.required}>*</Text>
              </Text>
              <Controller
                control={control}
                name="title"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.title && styles.inputError]}
                    placeholder="p.sh. Rrjedhje Ujit në Hol"
                    placeholderTextColor="#6B7280"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="sentences"
                  />
                )}
              />
              {errors.title && (
                <Text style={styles.errorText}>{errors.title.message}</Text>
              )}
            </View>

            {/* Notes Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                Shënime <Text style={styles.required}>*</Text>
              </Text>
              <Controller
                control={control}
                name="notes"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.textArea, errors.notes && styles.inputError]}
                    placeholder="Përshkruani problemin në detaje..."
                    placeholderTextColor="#6B7280"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    multiline
                    numberOfLines={6}
                    textAlignVertical="top"
                    autoCapitalize="sentences"
                  />
                )}
              />
              {errors.notes && (
                <Text style={styles.errorText}>{errors.notes.message}</Text>
              )}
            </View>

            {/* Anonymous Checkbox */}
            <Controller
              control={control}
              name="isAnonymous"
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  style={styles.checkboxRow}
                  onPress={() => onChange(!value)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[styles.checkbox, value && styles.checkboxChecked]}
                  >
                    {value && (
                      <MaterialCommunityIcons
                        name="check"
                        size={16}
                        color="#fff"
                      />
                    )}
                  </View>
                  <View style={styles.checkboxLabelContainer}>
                    <Text style={styles.checkboxLabel}>I panjohur</Text>
                    <Text style={styles.checkboxDescription}>
                      Emri dhe apartamenti juaj nuk do të shfaqen
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            />

            {/* Info Box */}
            <View style={styles.infoBox}>
              <MaterialCommunityIcons
                name="information"
                size={20}
                color="#007AFF"
              />
              <Text style={styles.infoText}>
                Problemi juaj do të shqyrtohet nga administratori i ndërtesës.
                Do të njoftoheni kur statusi të ndryshohet.
              </Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                isPending && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={isPending}
            >
              {isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <MaterialCommunityIcons name="send" size={20} color="#fff" />
                  <Text style={styles.submitButtonText}>Dërgo Raportin</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  form: {
    padding: 16,
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  required: {
    color: "#FF3B30",
  },
  input: {
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "transparent",
  },
  inputError: {
    borderColor: "#FF3B30",
  },
  textArea: {
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "transparent",
    minHeight: 120,
  },
  errorText: {
    fontSize: 14,
    color: "#FF3B30",
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#4B5563",
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  checkboxLabelContainer: {
    flex: 1,
    gap: 2,
  },
  checkboxLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  checkboxDescription: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "rgba(0, 122, 255, 0.1)",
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
  submitButton: {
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
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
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
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  emptyStateIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255, 149, 0, 0.1)",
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
    lineHeight: 24,
  },
});
