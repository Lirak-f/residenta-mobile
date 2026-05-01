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
import { useForgotPassword } from "../../api/authHooks";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getApiError } from "../../utils/errorHelpers";

type ForgotPasswordScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, "ForgotPassword">;
};

const ForgotPasswordScreen = ({ navigation }: ForgotPasswordScreenProps) => {
  const [email, setEmail] = useState("");
  const { mutate: forgotPassword, isPending } = useForgotPassword();

  const handleSubmit = () => {
    if (!email) {
      Alert.alert("Gabim", "Ju lutem shkruani adresën tuaj email");
      return;
    }

    forgotPassword(
      { email },
      {
        onSuccess: () => {
          navigation.navigate("ResetPassword", { email });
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
              <Text style={styles.title}>Keni harruar fjalëkalimin?</Text>
              <Text style={styles.subtitle}>
                Shkruani email-in tuaj dhe do t'ju dërgojmë një kod për ta
                rivendosur
              </Text>
            </View>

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

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.primaryButton}
                  onPress={handleSubmit}
                  disabled={isPending}
                  activeOpacity={0.9}
                >
                  {isPending ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.primaryButtonText}>Dërgo Kodin</Text>
                  )}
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
});

export default ForgotPasswordScreen;
