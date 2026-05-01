import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useIssues } from "../../api/issuesHooks";
import { IssueStatus } from "../../types";
import { IssuesStackParamList } from "../../navigation/IssuesNavigator";
import { getApiError } from "../../utils/errorHelpers";
import {
  issueStatusMap,
  issueStatusColors,
  albanianToStatusMap,
} from "../../utils/issueHelpers";

type FilterType = "Të Gjitha" | "Hapur" | "Në Procesin" | "Zgjidhur";

const IssuesScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<IssuesStackParamList>>();
  const [activeFilter, setActiveFilter] = useState<FilterType>("Të Gjitha");

  // Convert Albanian filter to English status
  const statusFilter =
    activeFilter === "Të Gjitha"
      ? undefined
      : (albanianToStatusMap[activeFilter] as IssueStatus);

  const {
    data: issues = [],
    isLoading,
    error,
    refetch,
  } = useIssues(undefined, statusFilter);

  const filters: FilterType[] = [
    "Të Gjitha",
    "Hapur",
    "Në Procesin",
    "Zgjidhur",
  ];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const months = [
      "Janar",
      "Shkurt",
      "Mars",
      "Prill",
      "Maj",
      "Qershor",
      "Korrik",
      "Gusht",
      "Shtator",
      "Tetor",
      "Nëntor",
      "Dhjetor",
    ];
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month}, ${year}`;
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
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
        <Text style={styles.headerTitle}>Probleme</Text>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() =>
            Alert.alert("Kërko", "Funksioni i kërkimit vjen së shpejti!")
          }
        >
          <MaterialCommunityIcons name="magnify" size={24} color="#9CA3AF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refetch}
            tintColor="#007AFF"
          />
        }
      >
        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <View style={styles.filterTabsContainer}>
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[
                  styles.filterTab,
                  activeFilter === filter && styles.filterTabActive,
                ]}
                onPress={() => setActiveFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    activeFilter === filter && styles.filterTabTextActive,
                  ]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Loading State */}
        {isLoading && !issues.length && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Duke ngarkuar...</Text>
          </View>
        )}

        {/* Error State */}
        {error && (
          <View style={styles.emptyState}>
            <View style={styles.emptyStateIconContainer}>
              <MaterialCommunityIcons
                name="alert-circle"
                size={48}
                color="#FF3B30"
              />
            </View>
            <Text style={styles.emptyStateTitle}>Ndodhi një gabim</Text>
            <Text style={styles.emptyStateDescription}>
              {getApiError(error, "Ju lutem provoni përsëri")}
            </Text>
          </View>
        )}

        {/* Issue List */}
        {!isLoading && !error && (
          <View style={styles.issueList}>
            {issues.length > 0 ? (
              issues.map((issue) => (
                <TouchableOpacity
                  key={issue.id}
                  style={styles.issueCard}
                  onPress={() =>
                    navigation.navigate("IssueDetail", { issueId: issue.id })
                  }
                >
                  <View style={styles.issueCardHeader}>
                    <Text style={styles.issueTitle}>{issue.title}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: `${issueStatusColors[issue.status]}33`,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          { color: issueStatusColors[issue.status] },
                        ]}
                      >
                        {issueStatusMap[issue.status]}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.buildingBadge}>
                    <MaterialCommunityIcons
                      name={issue.isAnonymous ? "incognito" : "office-building"}
                      size={14}
                      color="#9CA3AF"
                    />
                    <Text style={styles.buildingText}>
                      {issue.isAnonymous
                        ? "I panjohur"
                        : issue.building
                          ? `${issue.building.name} - Apt ${issue.apartmentNumber}`
                          : ""}
                    </Text>
                  </View>
                  <View style={styles.issueCardFooter}>
                    <Text style={styles.issueId}>
                      ID: {issue.id.slice(0, 8)}
                    </Text>
                    <Text style={styles.issueDate}>
                      {formatDate(issue.createdAt)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyState}>
                <View style={styles.emptyStateIconContainer}>
                  <MaterialCommunityIcons
                    name="hammer-wrench"
                    size={48}
                    color="#007AFF"
                  />
                </View>
                <Text style={styles.emptyStateTitle}>
                  Nuk u Gjetën Probleme
                </Text>
                <Text style={styles.emptyStateDescription}>
                  Asnjë problem nuk përputhet me filtrin e zgjedhur. Provoni të
                  zgjidhni një filtër tjetër ose raportoni një problem të ri.
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("CreateIssue")}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" />
      </TouchableOpacity>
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
    paddingTop: 16,
  },
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  filterTabsContainer: {
    flexDirection: "row",
    backgroundColor: "#1F2937",
    borderRadius: 8,
    padding: 4,
    gap: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: "center",
  },
  filterTabActive: {
    backgroundColor: "#007AFF",
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#9CA3AF",
  },
  filterTabTextActive: {
    color: "#ffffff",
    fontWeight: "600",
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 64,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#9CA3AF",
  },
  issueList: {
    paddingHorizontal: 16,
    gap: 16,
    paddingBottom: 100,
  },
  issueCard: {
    backgroundColor: "rgba(31, 41, 55, 0.5)",
    borderRadius: 12,
    padding: 16,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  issueCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  issueTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#ffffff",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  issueCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buildingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  buildingText: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  issueId: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  issueDate: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 64,
    paddingHorizontal: 32,
  },
  emptyStateIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(0, 122, 255, 0.1)",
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
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default IssuesScreen;
