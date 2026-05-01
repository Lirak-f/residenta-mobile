import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { useRegister } from "../../api/authHooks";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getApiError } from "../../utils/errorHelpers";

const registerSchema = z
  .object({
    fullName: z.string().min(2, "Emri duhet të jetë të paktën 2 karaktere"),
    email: z.string().email("Adresa email nuk është e vlefshme"),
    password: z
      .string()
      .min(6, "Fjalëkalimi duhet të jetë të paktën 6 karaktere"),
    confirmPassword: z.string().min(1, "Konfirmo fjalëkalimin"),
    buildingCode: z.string().min(1, "Kodi i ndërtesës është i detyrueshëm"),
    apartmentNumber: z
      .string()
      .min(1, "Numri i apartamentit është i detyrueshëm"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Fjalëkalimet nuk përputhen",
    path: ["confirmPassword"],
  })
  .refine((data) => data.buildingCode.length === 5, {
    message: "Kodi i ndërtesës duhet të jetë 5 karaktere",
    path: ["buildingCode"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

type RegisterScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, "Register">;
};

const RegisterScreen = ({ navigation }: RegisterScreenProps) => {
  const { mutate: register, isPending } = useRegister();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
      buildingCode: "",
      apartmentNumber: "",
    },
  });

  const onSubmit = (data: RegisterFormData) => {
    register(
      {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        role: "RESIDENT",
        buildingCode: data.buildingCode,
        apartmentNumber: data.apartmentNumber,
      },
      {
        onSuccess: (result) => {
          navigation.navigate("EmailVerification", {
            email: result.user.email,
          });
        },
        onError: (error: unknown) => {
          Alert.alert(
            "Regjistrimi dështoi",
            getApiError(error, "Diçka shkoi keq"),
          );
        },
      },
    );
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuDZJ5oq9btpXE4Rr01tG9XgEzd5EcOcbR3ttaTFaSFbiZF-cFceJlAoV_bJ3qjzDdpDN-U_HiVxnSD4rkWbgcXvYHlgS0PgfKO_6SYNu06C6vZ_ITnCKFxnDZaNTqYLDwvfw_dT_kNhKAkjx5kYar_nwXR2T4iDWFpkWWUg2YOrtyOAGxMBAcRbXY6aTW5bXl3bxqm8paHRkAFx67vYI-z_VKqf5DDM8mAcAV3Yp9HhRWiJiBhxlqBwhJ-5YnMMcQcm7wHAevG0xsmY",
        }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <View style={styles.overlay} />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.contentContainer}>
              {/* Back Button */}
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
              >
                <MaterialCommunityIcons
                  name="chevron-left"
                  size={28}
                  color="#FFFFFF"
                />
              </TouchableOpacity>

              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>Krijo Llogari</Text>
                <Text style={styles.subtitle}>Le të fillojmë.</Text>
              </View>

              {/* Form */}
              <View style={styles.form}>
                {/* Full Name */}
                <Controller
                  control={control}
                  name="fullName"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={[
                          styles.input,
                          errors.fullName && styles.inputError,
                        ]}
                        placeholder="Emri i Plotë"
                        placeholderTextColor="#6B7280"
                        value={value}
                        onChangeText={onChange}
                      />
                      {errors.fullName && (
                        <Text style={styles.errorText}>
                          {errors.fullName.message}
                        </Text>
                      )}
                    </View>
                  )}
                />

                {/* Email */}
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={[
                          styles.input,
                          errors.email && styles.inputError,
                        ]}
                        placeholder="Adresa Email"
                        placeholderTextColor="#6B7280"
                        value={value}
                        onChangeText={onChange}
                        autoCapitalize="none"
                        keyboardType="email-address"
                      />
                      {errors.email && (
                        <Text style={styles.errorText}>
                          {errors.email.message}
                        </Text>
                      )}
                    </View>
                  )}
                />

                {/* Password */}
                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={[
                          styles.input,
                          errors.password && styles.inputError,
                        ]}
                        placeholder="Fjalëkalimi"
                        placeholderTextColor="#6B7280"
                        value={value}
                        onChangeText={onChange}
                        secureTextEntry
                      />
                      {errors.password && (
                        <Text style={styles.errorText}>
                          {errors.password.message}
                        </Text>
                      )}
                    </View>
                  )}
                />

                {/* Confirm Password */}
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={[
                          styles.input,
                          errors.confirmPassword && styles.inputError,
                        ]}
                        placeholder="Konfirmo Fjalëkalimin"
                        placeholderTextColor="#6B7280"
                        value={value}
                        onChangeText={onChange}
                        secureTextEntry
                      />
                      {errors.confirmPassword && (
                        <Text style={styles.errorText}>
                          {errors.confirmPassword.message}
                        </Text>
                      )}
                    </View>
                  )}
                />

                {/* Building Code */}
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionLabelText}>Ndërtesa</Text>
                </View>
                <Controller
                  control={control}
                  name="buildingCode"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={[
                          styles.input,
                          styles.codeInput,
                          errors.buildingCode && styles.inputError,
                        ]}
                        placeholder="Kodi i ndërtesës (p.sh. AB3X7)"
                        placeholderTextColor="#6B7280"
                        value={value}
                        onChangeText={(v) => onChange(v.toUpperCase())}
                        autoCapitalize="characters"
                        maxLength={5}
                      />
                      {errors.buildingCode && (
                        <Text style={styles.errorText}>
                          {errors.buildingCode.message}
                        </Text>
                      )}
                    </View>
                  )}
                />

                {/* Apartment Number */}
                <Controller
                  control={control}
                  name="apartmentNumber"
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={[
                          styles.input,
                          errors.apartmentNumber && styles.inputError,
                        ]}
                        placeholder="Nr. Apartamentit (p.sh. A12)"
                        placeholderTextColor="#6B7280"
                        value={value}
                        onChangeText={onChange}
                        autoCapitalize="characters"
                      />
                      {errors.apartmentNumber && (
                        <Text style={styles.errorText}>
                          {errors.apartmentNumber.message}
                        </Text>
                      )}
                    </View>
                  )}
                />

                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={styles.registerButton}
                    onPress={handleSubmit(onSubmit)}
                    disabled={isPending}
                    activeOpacity={0.9}
                  >
                    {isPending ? (
                      <ActivityIndicator color="#ffffff" />
                    ) : (
                      <Text style={styles.registerButtonText}>Regjistrohu</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Sign In Link */}
              <View style={styles.signInContainer}>
                <Text style={styles.signInText}>Keni një llogari? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.signInLink}>Hyr</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B151F",
  },
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "flex-end",
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 60,
    maxWidth: 448,
    width: "100%",
    alignSelf: "center",
  },
  backButton: {
    marginBottom: 24,
    width: 40,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#9CA3AF",
  },
  form: {
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "rgba(22, 34, 46, 0.5)",
    borderWidth: 1,
    borderColor: "#374151",
    borderRadius: 12,
    color: "#FFFFFF",
    fontSize: 14,
  },
  codeInput: {
    letterSpacing: 4,
    fontSize: 16,
    fontWeight: "600",
  },
  inputError: {
    borderColor: "#FF3B30",
  },
  errorText: {
    fontSize: 12,
    color: "#FF3B30",
    marginTop: 4,
    paddingHorizontal: 4,
  },
  sectionLabel: {
    marginBottom: 8,
  },
  sectionLabelText: {
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  buttonContainer: {
    marginTop: 8,
  },
  registerButton: {
    width: "100%",
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  registerButtonText: {
    color: "#FFFFFF",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
  },
  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  signInText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  signInLink: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "500",
  },
});

export default RegisterScreen;
