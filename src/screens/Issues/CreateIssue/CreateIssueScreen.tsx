import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useUserAssignments } from "../../../api/issuesHooks";
import { CreateIssueForm } from "./CreateIssueForm";

const CreateIssueScreen = () => {
  const navigation = useNavigation();
  const { data: assignments = [], isLoading: assignmentsLoading } =
    useUserAssignments();

  if (assignmentsLoading) {
    return (
      <SafeAreaView style={styles.container} edges={["top"]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Duke ngarkuar...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (assignments.length === 0) {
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
          <Text style={styles.headerTitle}>Raporto Problem</Text>
          <View style={styles.iconButton} />
        </View>
        <View style={styles.emptyState}>
          <View style={styles.emptyStateIconContainer}>
            <MaterialCommunityIcons
              name="home-alert"
              size={48}
              color="#FF9500"
            />
          </View>
          <Text style={styles.emptyStateTitle}>
            Nuk keni ndërtesë të caktuar
          </Text>
          <Text style={styles.emptyStateDescription}>
            Ju lutem kontaktoni administratorin tuaj për t'ju caktuar një
            ndërtesë dhe apartament përpara se të raportoni një problem.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return <CreateIssueForm assignments={assignments} />;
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

export default CreateIssueScreen;
