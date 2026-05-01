import React, { useEffect } from "react";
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
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useForm, Controller } from "react-hook-form";
import { PickerField } from "../../../components/PickerField";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnnouncementsStackParamList } from "../../../navigation/AnnouncementsNavigator";
import {
  createAnnouncementSchema,
  CreateAnnouncementInput,
} from "../../../schemas/announcementSchemas";
import {
  useCreateAnnouncement,
  useUpdateAnnouncement,
  useAnnouncement,
} from "../../../api/announcementsHooks";
import { apiClient } from "../../../api/client";
import { Building } from "../../../types";
import { getApiError } from "../../../utils/errorHelpers";
import { getAnnouncementTypeOptions } from "../../../utils/announcementTypeHelpers";

type NavigationProp = NativeStackNavigationProp<
  AnnouncementsStackParamList,
  "CreateAnnouncement"
>;

interface CreateAnnouncementFormProps {
  announcementId?: string;
}

export const CreateAnnouncementForm = ({
  announcementId,
}: CreateAnnouncementFormProps) => {
  const navigation = useNavigation<NavigationProp>();
  const isEditMode = !!announcementId;

  const { mutate: createAnnouncement, isPending: isCreating } =
    useCreateAnnouncement();
  const { mutate: updateAnnouncement, isPending: isUpdating } =
    useUpdateAnnouncement();
  const { data: existingAnnouncement, isLoading: isLoadingAnnouncement } =
    useAnnouncement(announcementId || "");

  const [buildings, setBuildings] = React.useState<Building[]>([]);
  const [isLoadingBuildings, setIsLoadingBuildings] = React.useState(true);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateAnnouncementInput>({
    resolver: zodResolver(createAnnouncementSchema),
    mode: "onBlur",
    defaultValues: {
      type: "GENERAL",
      title: "",
      content: "",
      buildingId: "",
    },
  });

  // Fetch admin's buildings
  useEffect(() => {
    const fetchBuildings = async () => {
      try {
        const response = await apiClient.get("/api/buildings/mine");
        setBuildings(response.data);

        // Set default building if only one exists
        if (response.data.length === 1 && !isEditMode) {
          reset({
            type: "GENERAL",
            title: "",
            content: "",
            buildingId: response.data[0].id,
          });
        }
      } catch (error) {
        Alert.alert(
          "Gabim",
          getApiError(error, "Nuk mund të ngarkohen ndërtesat"),
        );
      } finally {
        setIsLoadingBuildings(false);
      }
    };

    fetchBuildings();
  }, []);

  // Load existing announcement data in edit mode
  useEffect(() => {
    if (isEditMode && existingAnnouncement) {
      reset({
        type: existingAnnouncement.type,
        title: existingAnnouncement.title,
        content: existingAnnouncement.content,
        buildingId: existingAnnouncement.buildingId,
      });
    }
  }, [existingAnnouncement, isEditMode, reset]);

  const onSubmit = (data: CreateAnnouncementInput) => {
    if (isEditMode && announcementId) {
      // Update existing announcement
      updateAnnouncement(
        {
          announcementId,
          data: {
            type: data.type,
            title: data.title,
            content: data.content,
          },
        },
        {
          onSuccess: () => {
            Alert.alert("Sukses", "Njoftimi u përditësua me sukses!", [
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
        },
      );
    } else {
      // Create new announcement
      createAnnouncement(data, {
        onSuccess: () => {
          Alert.alert("Sukses", "Njoftimi u krijua me sukses!", [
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
    }
  };

  const isPending = isCreating || isUpdating;
  const isLoading = isLoadingBuildings || (isEditMode && isLoadingAnnouncement);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#137fec" />
        </View>
      </SafeAreaView>
    );
  }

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
          <Text style={styles.headerTitle}>
            {isEditMode ? "Ndrysho Njoftimin" : "Krijo Njoftim"}
          </Text>
          <View style={styles.iconButton} />
        </View>

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            {/* Type Selector */}
            <Controller
              control={control}
              name="type"
              render={({ field: { onChange, value } }) => (
                <PickerField
                  label="Lloji i Njoftimit"
                  value={value}
                  onChange={onChange}
                  options={getAnnouncementTypeOptions()}
                  placeholder="Zgjidhni llojin e njoftimit"
                  error={errors.type?.message}
                  required
                />
              )}
            />

            {/* Building Selector - Only show if multiple buildings and not edit mode */}
            {buildings.length > 1 && !isEditMode && (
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
                    placeholder="Zgjidhni ndërtesën"
                    error={errors.buildingId?.message}
                    required
                  />
                )}
              />
            )}

            {/* Title Input */}
            <View style={styles.formGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>
                  Titulli <Text style={styles.required}>*</Text>
                </Text>
                <Controller
                  control={control}
                  name="title"
                  render={({ field: { value } }) => (
                    <Text style={styles.charCount}>{value.length}/100</Text>
                  )}
                />
              </View>
              <Controller
                control={control}
                name="title"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.input, errors.title && styles.inputError]}
                    placeholder="Shkruani titullin e njoftimit"
                    placeholderTextColor="#6B7280"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    maxLength={100}
                  />
                )}
              />
              {errors.title && (
                <Text style={styles.errorText}>{errors.title.message}</Text>
              )}
            </View>

            {/* Content Input */}
            <View style={styles.formGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>
                  Përmbajtja <Text style={styles.required}>*</Text>
                </Text>
                <Controller
                  control={control}
                  name="content"
                  render={({ field: { value } }) => (
                    <Text style={styles.charCount}>{value.length}/5000</Text>
                  )}
                />
              </View>
              <Controller
                control={control}
                name="content"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[
                      styles.textArea,
                      errors.content && styles.inputError,
                    ]}
                    placeholder="Shkruani përmbajtjen e njoftimit"
                    placeholderTextColor="#6B7280"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    multiline
                    numberOfLines={8}
                    textAlignVertical="top"
                    maxLength={5000}
                  />
                )}
              />
              {errors.content && (
                <Text style={styles.errorText}>{errors.content.message}</Text>
              )}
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
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isEditMode ? "Ruaj Ndryshimet" : "Publiko Njoftimin"}
                </Text>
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
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
  formGroup: {
    gap: 8,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#E5E7EB",
  },
  required: {
    color: "#EF4444",
  },
  charCount: {
    fontSize: 12,
    color: "#6B7280",
  },
  input: {
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "rgba(75, 85, 99, 0.3)",
  },
  textArea: {
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#ffffff",
    borderWidth: 1,
    borderColor: "rgba(75, 85, 99, 0.3)",
    minHeight: 150,
  },
  inputError: {
    borderColor: "#EF4444",
  },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: "#137fec",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
});
