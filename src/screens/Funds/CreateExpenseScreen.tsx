import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  Switch,
  Platform,
  ActivityIndicator,
  Modal,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getApiError } from "../../utils/errorHelpers";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useAuthStore } from "../../store/authStore";
import { useCreateExpense } from "../../api/fundsHooks";
import {
  createExpenseSchema,
  CreateExpenseFormData,
  CreateExpenseInput,
} from "../../schemas/fundSchemas";
import { ExpenseCategory } from "../../types";
import { PickerField } from "../../components/PickerField";

const CreateExpenseScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const buildingId =
    user?.administratedBuildings?.[0]?.id ||
    user?.residentAssignments?.[0]?.buildingId;

  const [showDatePicker, setShowDatePicker] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateExpenseFormData>({
    resolver: zodResolver(createExpenseSchema),
    mode: "onBlur",
    defaultValues: {
      occurredAt: new Date(),
      isRecurring: false,
      description: "",
    },
  });

  const createExpenseMutation = useCreateExpense();
  const isRecurring = watch("isRecurring");

  const onSubmit = (data: CreateExpenseFormData) => {
    if (!buildingId) {
      Alert.alert("Gabim", "Nuk u gjet ndërtesa");
      return;
    }

    const expenseData: CreateExpenseInput = {
      category: data.category,
      name: data.name,
      description: data.description || undefined,
      amount: data.amount,
      occurredAt: data.occurredAt.toISOString(),
      isRecurring: data.isRecurring,
    };

    createExpenseMutation.mutate(
      { buildingId, data: expenseData },
      {
        onSuccess: () => {
          Alert.alert(
            "Sukses",
            isRecurring
              ? "Shpenzimi i përsëritur u krijua me sukses"
              : "Shpenzimi u krijua me sukses",
            [{ text: "OK", onPress: () => navigation.goBack() }],
          );
        },
        onError: (error: unknown) => {
          Alert.alert("Gabim", getApiError(error, "Diqka shkoi keq"));
        },
      },
    );
  };

  const categoryOptions: { label: string; value: ExpenseCategory }[] = [
    { label: "Mirëmbajtje", value: "MAINTENANCE" },
    { label: "Shërbime", value: "UTILITIES" },
    { label: "Pastrimi", value: "CLEANING" },
    { label: "Siguria", value: "SECURITY" },
    { label: "Të tjera", value: "OTHER" },
  ];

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
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Category */}
        <View style={styles.inputContainer}>
          <Text style={styles.sectionLabelText}>Kategoria *</Text>
          <Controller
            control={control}
            name="category"
            render={({ field: { onChange, value } }) => (
              <PickerField
                options={categoryOptions}
                value={value}
                onChange={onChange}
                placeholder="Zgjidh kategorinë"
              />
            )}
          />
          {errors.category && (
            <Text style={styles.errorText}>{errors.category.message}</Text>
          )}
        </View>

        {/* Name */}
        <View style={styles.inputContainer}>
          <Text style={styles.sectionLabelText}>Emri *</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="P.sh. Riparimi i Ashensorit"
                placeholderTextColor="#6B7280"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
              />
            )}
          />
          {errors.name && (
            <Text style={styles.errorText}>{errors.name.message}</Text>
          )}
        </View>

        {/* Description (optional) */}
        <View style={styles.inputContainer}>
          <Text style={styles.sectionLabelText}>Përshkrimi (opsional)</Text>
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  errors.description && styles.inputError,
                ]}
                placeholder="Detaje rreth shpenzimit..."
                placeholderTextColor="#6B7280"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            )}
          />
          {errors.description && (
            <Text style={styles.errorText}>{errors.description.message}</Text>
          )}
        </View>

        {/* Date */}
        <View style={styles.inputContainer}>
          <Text style={styles.sectionLabelText}>Data e Shpenzimit *</Text>
          <Controller
            control={control}
            name="occurredAt"
            render={({ field: { onChange, value } }) => (
              <>
                <TouchableOpacity
                  style={[
                    styles.input,
                    styles.row,
                    errors.occurredAt && styles.inputError,
                  ]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <MaterialCommunityIcons
                    name="calendar"
                    size={20}
                    color="#9CA3AF"
                  />
                  <Text style={styles.dateText}>
                    {value.toLocaleDateString("sq-AL", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </Text>
                </TouchableOpacity>

                <Modal
                  visible={showDatePicker}
                  transparent
                  animationType="slide"
                  onRequestClose={() => setShowDatePicker(false)}
                >
                  <Pressable
                    style={styles.dateModalBackdrop}
                    onPress={() => setShowDatePicker(false)}
                  />
                  <View style={styles.dateSheet}>
                    <View style={styles.dateSheetHeader}>
                      <Text style={styles.dateSheetTitle}>
                        Data e Shpenzimit
                      </Text>
                      <TouchableOpacity
                        onPress={() => setShowDatePicker(false)}
                        style={styles.dateDoneButton}
                      >
                        <Text style={styles.dateDoneButtonText}>U krye</Text>
                      </TouchableOpacity>
                    </View>
                    <DateTimePicker
                      value={value}
                      mode="date"
                      display="spinner"
                      textColor="#ffffff"
                      themeVariant="dark"
                      maximumDate={new Date()}
                      onChange={(
                        _event: DateTimePickerEvent,
                        selectedDate?: Date,
                      ) => {
                        if (selectedDate) onChange(selectedDate);
                      }}
                      style={styles.datePicker}
                    />
                  </View>
                </Modal>
              </>
            )}
          />
          {errors.occurredAt && (
            <Text style={styles.errorText}>{errors.occurredAt.message}</Text>
          )}
        </View>

        {/* Amount */}
        <View style={styles.inputContainer}>
          <Text style={styles.sectionLabelText}>Shuma (€) *</Text>
          <Controller
            control={control}
            name="amount"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                style={[styles.input, errors.amount && styles.inputError]}
                placeholder="0.00"
                placeholderTextColor="#6B7280"
                onBlur={onBlur}
                onChangeText={(text) => {
                  const numericValue = parseFloat(text);
                  onChange(isNaN(numericValue) ? undefined : numericValue);
                }}
                value={value != null ? value.toString() : ""}
                keyboardType="decimal-pad"
              />
            )}
          />
          {errors.amount && (
            <Text style={styles.errorText}>{errors.amount.message}</Text>
          )}
        </View>

        {/* Recurring Toggle */}
        <View style={styles.inputContainer}>
          <View style={styles.switchRow}>
            <View style={styles.switchLabelContainer}>
              <Text style={styles.switchLabel}>
                Shpenzim i Përsëritur Mujor
              </Text>
              <Text style={styles.switchDescription}>
                Krijon automatikisht këtë shpenzim çdo muaj
              </Text>
            </View>
            <Controller
              control={control}
              name="isRecurring"
              render={({ field: { onChange, value } }) => (
                <Switch
                  value={value}
                  onValueChange={onChange}
                  trackColor={{ false: "#374151", true: "#007AFF80" }}
                  thumbColor={value ? "#007AFF" : "#9CA3AF"}
                />
              )}
            />
          </View>
          {isRecurring && (
            <View style={styles.infoBox}>
              <MaterialCommunityIcons
                name="information"
                size={16}
                color="#007AFF"
              />
              <Text style={styles.infoText}>
                Shpenzimi i parë do të krijohet për këtë muaj. Shpenzimet e
                ardhshme do të krijohen automatikisht çdo muaj.
              </Text>
            </View>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            createExpenseMutation.isPending && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmit(onSubmit)}
          disabled={createExpenseMutation.isPending}
          activeOpacity={0.9}
        >
          {createExpenseMutation.isPending ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.submitButtonText}>Ruaj Shpenzimin</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101922",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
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
  inputContainer: {
    marginBottom: 16,
  },
  sectionLabelText: {
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "500",
    marginBottom: 8,
  },
  input: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "rgba(22, 34, 46, 0.8)",
    borderWidth: 1,
    borderColor: "#374151",
    borderRadius: 12,
    color: "#FFFFFF",
    fontSize: 14,
  },
  inputError: {
    borderColor: "#FF3B30",
  },
  textArea: {
    height: 100,
    paddingTop: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dateText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  dateModalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  dateSheet: {
    backgroundColor: "#192633",
    paddingTop: 16,
    paddingBottom: Platform.OS === "ios" ? 34 : 18,
    paddingHorizontal: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  dateSheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  dateSheetTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
  },
  dateDoneButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  dateDoneButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#137fec",
  },
  datePicker: {
    width: "100%",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  switchLabelContainer: {
    flex: 1,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#FFFFFF",
  },
  switchDescription: {
    color: "#9CA3AF",
    fontSize: 12,
    marginTop: 4,
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    backgroundColor: "#007AFF20",
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
  },
  infoText: {
    flex: 1,
    color: "#60A5FA",
    fontSize: 13,
    lineHeight: 18,
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 12,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  submitButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default CreateExpenseScreen;
