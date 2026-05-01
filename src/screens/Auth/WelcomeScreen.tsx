import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Dimensions,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

type WelcomeScreenProps = {
  navigation: NativeStackNavigationProp<AuthStackParamList, "Welcome">;
};

const { height } = Dimensions.get("window");

const WelcomeScreen = ({ navigation }: WelcomeScreenProps) => {
  return (
    <View style={styles.container}>
      {/* Header Image with Gradient Overlay */}
      <View style={styles.headerImageContainer}>
        <ImageBackground
          source={{
            uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuB2RaRBEdWy3jmzwgp2YJie7E5Jo9YFHr6VWrCYRZdI4VV9pyjM9nnLZlEGef9tVuG42NaZPQnc4WZv31ehmzWiTdgO2LlhBIHdBS1HJD6YGeCVnjruhqlQfVWHot_ecufmFwqpLUdSWZbLNJr_snc_QtMzLgB17uFvkxPlQNH4uIz_WhCui7S9ZbPkXsJBK-2NmloAl-elm4AGP8VxJFjzzgN3pgZcmThG59GcDrhBTrtbdyvZoJwpFmUw1dv2_mVtr2mSHkTQ07s",
          }}
          style={styles.headerImage}
          resizeMode="cover"
        >
          <LinearGradient
            colors={["transparent", "rgba(16, 25, 34, 0.7)", "#101922"]}
            style={styles.gradient}
            locations={[0, 0.5, 1]}
          />
        </ImageBackground>
      </View>

      {/* Main Content */}
      <View style={styles.contentContainer}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <MaterialCommunityIcons
            name="office-building"
            size={48}
            color="#137fec"
          />
        </View>

        {/* Headline & Body Text */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>Mirë se vini në shtëpi</Text>
          <Text style={styles.subtitle}>
            Aplikacioni juaj për pagesat, përditësimet e komunitetit dhe
            mbështetje.
          </Text>
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate("Login")}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Hyr</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate("Register")}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>
              Banor i Ri? Regjistrohu Këtu
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101922",
  },
  headerImageContainer: {
    width: "100%",
    height: height * 0.4,
  },
  headerImage: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
    marginTop: -96,
    zIndex: 10,
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "rgba(19, 127, 236, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 24,
  },
  textContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#ffffff",
    textAlign: "center",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 320,
  },
  spacer: {
    flex: 1,
  },
  buttonContainer: {
    width: "100%",
    gap: 16,
    marginTop: 48,
  },
  primaryButton: {
    backgroundColor: "#137fec",
    paddingVertical: 18,
    borderRadius: 12,
    shadowColor: "#137fec",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryButtonText: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.24,
  },
  secondaryButton: {
    backgroundColor: "rgba(19, 127, 236, 0.2)",
    paddingVertical: 18,
    borderRadius: 12,
  },
  secondaryButtonText: {
    color: "#ffffff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.24,
  },
  forgotPasswordContainer: {
    paddingTop: 24,
    alignItems: "center",
  },
  forgotPasswordText: {
    color: "#137fec",
    fontSize: 14,
    fontWeight: "500",
  },
});

export default WelcomeScreen;
