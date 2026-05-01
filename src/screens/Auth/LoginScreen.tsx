import React, { useState } from "react";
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
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { useLogin } from "../../api/authHooks";
import { getApiError } from "../../utils/errorHelpers";

type LoginScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, "Login">;
};

const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { mutate: login, isPending } = useLogin();

  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert("Gabim", "Ju lutem plotësoni të gjitha fushat");
      return;
    }

    login(
      { email, password },
      {
        onError: (error: unknown) => {
          Alert.alert(
            "Hyrja Dështoi",
            getApiError(error, "Kredencialet janë të pavlefshme"),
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
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Mirë se u Kthyet</Text>
              <Text style={styles.subtitle}>Hyni në llogarinë tuaj.</Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Adresa Email"
                  placeholderTextColor="#9CA3AF"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Fjalëkalimi"
                  placeholderTextColor="#9CA3AF"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.signInButton}
                  onPress={handleLogin}
                  disabled={isPending}
                  activeOpacity={0.9}
                >
                  {isPending ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.signInButtonText}>Hyr</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Register Link */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>Banor i Ri? </Text>
              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={styles.registerLink}>Regjistrohu Këtu</Text>
              </TouchableOpacity>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity
              style={styles.forgotPasswordContainer}
              onPress={() => navigation.navigate("ForgotPassword")}
            >
              <Text style={styles.forgotPasswordText}>
                Keni harruar fjalëkalimin?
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
  buttonContainer: {
    marginTop: 16,
  },
  signInButton: {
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
  signInButtonText: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  registerText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  registerLink: {
    fontSize: 14,
    color: "#0D94FE",
    fontWeight: "600",
  },
  forgotPasswordContainer: {
    alignItems: "center",
  },
  forgotPasswordText: {
    fontSize: 14,
    color: "#0D94FE",
    fontWeight: "500",
  },
});

export default LoginScreen;
