import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { useResetPassword, useForgotPassword } from "../../api/authHooks";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getApiError } from "../../utils/errorHelpers";

type ResetPasswordScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, "ResetPassword">;
  route: RouteProp<AuthStackParamList, "ResetPassword">;
};

const resetPasswordSchema = z
  .object({
    code: z.string().length(6, "Kodi duhet të jetë 6 shifra"),
    newPassword: z
      .string()
      .min(6, "Fjalëkalimi duhet të ketë së paku 6 karaktere"),
    confirmPassword: z.string().min(1, "Ju lutem konfirmoni fjalëkalimin"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Fjalëkalimet nuk përputhen",
    path: ["confirmPassword"],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

const ResetPasswordScreen = ({
  navigation,
  route,
}: ResetPasswordScreenProps) => {
  const { email } = route.params;
  const { mutate: resetPassword, isPending: isResetting } = useResetPassword();
  const { mutate: forgotPassword, isPending: isResending } =
    useForgotPassword();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = (data: ResetPasswordFormData) => {
    resetPassword(
      { email, code: data.code, newPassword: data.newPassword },
      {
        onSuccess: () => {
          Alert.alert(
            "Sukses",
            "Fjalëkalimi u ndryshua me sukses. Mund të hyni me fjalëkalimin e ri.",
            [{ text: "Hyr", onPress: () => navigation.navigate("Login") }],
          );
        },
        onError: (error: unknown) => {
          Alert.alert(
            "Gabim",
            getApiError(error, "Kodi është i pavlefshëm ose ka skaduar"),
          );
        },
      },
    );
  };

  const handleResend = () => {
    forgotPassword(
      { email },
      {
        onSuccess: () => {
          Alert.alert("Sukses", "Kodi i ri u dërgua në email-in tuaj");
        },
        onError: (error: unknown) => {
          Alert.alert(
            "Gabim",
            getApiError(
              error,
              "Nuk mund të dërgojmë kodin. Ju lutem provoni sërish.",
            ),
          );
        },
      },
    );
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{
          uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuDZi0v2vmUaxzgC0v0bczHvaL8vlFfm4BN46aCoDMXzW8genX-PgdJUcHJGDuuU523pcvisdUPNQeuPPNu49folfIs1CvyjkKy2_LrjPSMZhzyyYbvvhSmZXH7uydCbKZXk68owmdlkJZXRk3SBekXNEuziQZMykxTU1KR4swPQ4iM0Z2ZP5qngJ_ZS5hDOafnCNvW5SFAik1O-oRGAIdH8BSXjtInFClV03O411tScVL_Q_a-YsmYlsHeWFoaWa1j6NEGdutYEkRp7",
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
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <MaterialCommunityIcons
                name="chevron-left"
                size={28}
                color="#E5E7EB"
              />
            </TouchableOpacity>

            <View style={styles.header}>
              <Text style={styles.title}>Rivendosni Fjalëkalimin</Text>
              <Text style={styles.subtitle}>
                Shkruani kodin që keni marrë dhe fjalëkalimin e ri
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Controller
                  control={control}
                  name="code"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={[styles.input, styles.codeInput]}
                      placeholder="000000"
                      placeholderTextColor="#9CA3AF"
                      value={value}
                      onChangeText={onChange}
                      keyboardType="number-pad"
                      maxLength={6}
                      textAlign="center"
                    />
                  )}
                />
                {errors.code && (
                  <Text style={styles.errorText}>{errors.code.message}</Text>
                )}
              </View>

              <View style={styles.inputContainer}>
                <Controller
                  control={control}
                  name="newPassword"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={styles.input}
                      placeholder="Fjalëkalimi i Ri"
                      placeholderTextColor="#9CA3AF"
                      value={value}
                      onChangeText={onChange}
                      secureTextEntry
                    />
                  )}
                />
                {errors.newPassword && (
                  <Text style={styles.errorText}>
                    {errors.newPassword.message}
                  </Text>
                )}
              </View>

              <View style={styles.inputContainer}>
                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      style={styles.input}
                      placeholder="Konfirmo Fjalëkalimin"
                      placeholderTextColor="#9CA3AF"
                      value={value}
                      onChangeText={onChange}
                      secureTextEntry
                    />
                  )}
                />
                {errors.confirmPassword && (
                  <Text style={styles.errorText}>
                    {errors.confirmPassword.message}
                  </Text>
                )}
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleSubmit(onSubmit)}
                  disabled={isResetting}
                  activeOpacity={0.9}
                >
                  {isResetting ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.primaryButtonText}>
                      Ruaj Fjalëkalimin
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.resendContainer}
              onPress={handleResend}
              disabled={isResending}
            >
              <Text style={styles.resendText}>
                {isResending
                  ? "Duke dërguar..."
                  : "Keni harruar kodin? Ridërgoni →"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D1117",
  },
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(13, 17, 23, 0.8)",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 60,
  },
  backButton: {
    position: "absolute",
    top: 60,
    left: 24,
    zIndex: 10,
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#E5E7EB",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  form: {
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 12,
    color: "#ffffff",
    fontSize: 16,
  },
  codeInput: {
    fontSize: 28,
    fontWeight: "bold",
    letterSpacing: 8,
  },
  errorText: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  buttonContainer: {
    marginTop: 8,
  },
  primaryButton: {
    width: "100%",
    backgroundColor: "#0D94FE",
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: "#0D94FE",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryButtonText: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
  resendContainer: {
    alignItems: "center",
  },
  resendText: {
    fontSize: 14,
    color: "#0D94FE",
    fontWeight: "500",
  },
});

export default ResetPasswordScreen;
