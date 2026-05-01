import React, { useState, useEffect, useRef } from "react";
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
import { RouteProp, useNavigation } from "@react-navigation/native";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { useVerifyEmail, useResendVerification } from "../../api/authHooks";
import { getApiError } from "../../utils/errorHelpers";

type EmailVerificationScreenProps = {
  route: RouteProp<AuthStackParamList, "EmailVerification">;
};

const RESEND_COOLDOWN = 60;

const EmailVerificationScreen = ({ route }: EmailVerificationScreenProps) => {
  const { email, modal } = route.params;
  const navigation = useNavigation();
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { mutate: verifyEmail, isPending: isVerifying } = useVerifyEmail();
  const { mutate: resendVerification, isPending: isResending } =
    useResendVerification();

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startCooldown = () => {
    setCooldown(RESEND_COOLDOWN);
    intervalRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerify = () => {
    if (code.length !== 6) {
      Alert.alert("Gabim", "Ju lutem shkruani kodin 6-shifror");
      return;
    }

    verifyEmail(
      { email, code },
      {
        onSuccess: () => {
          if (modal) {
            navigation.goBack();
          }
        },
        onError: (error: unknown) => {
          Alert.alert(
            "Verifikimi Dështoi",
            getApiError(error, "Kodi është i pavlefshëm ose ka skaduar"),
          );
        },
      },
    );
  };

  const handleResend = () => {
    if (cooldown > 0 || isResending) return;

    resendVerification(
      { email },
      {
        onSuccess: () => {
          Alert.alert("Sukses", "Kodi i ri u dërgua në email-in tuaj");
          startCooldown();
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
            <View style={styles.header}>
              <Text style={styles.title}>Verifikoni Email-in</Text>
              <Text style={styles.subtitle}>
                Kemi dërguar një kod 6-shifror tek
              </Text>
              <Text style={styles.email}>{email}</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[styles.input, styles.codeInput]}
                  placeholder="000000"
                  placeholderTextColor="#9CA3AF"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  maxLength={6}
                  textAlign="center"
                />
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleVerify}
                  disabled={isVerifying}
                  activeOpacity={0.9}
                >
                  {isVerifying ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Verifiko</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Nuk e morët kodin? </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={cooldown > 0 || isResending}
              >
                <Text
                  style={[
                    styles.resendLink,
                    (cooldown > 0 || isResending) && styles.resendLinkDisabled,
                  ]}
                >
                  {cooldown > 0
                    ? `Ridërgoni (${cooldown}s)`
                    : "Ridërgoni kodin"}
                </Text>
              </TouchableOpacity>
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
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#E5E7EB",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#9CA3AF",
  },
  email: {
    fontSize: 15,
    color: "#0D94FE",
    fontWeight: "600",
    marginTop: 4,
  },
  form: {
    marginBottom: 24,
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
  buttonContainer: {
    marginTop: 16,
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
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  resendText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  resendLink: {
    fontSize: 14,
    color: "#0D94FE",
    fontWeight: "600",
  },
  resendLinkDisabled: {
    color: "#4B5563",
  },
});

export default EmailVerificationScreen;
