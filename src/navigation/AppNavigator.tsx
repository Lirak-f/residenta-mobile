import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import HomeScreen from "../screens/Home/HomeScreen";
import FundsNavigator from "./FundsNavigator";
import PaymentsNavigator from "./PaymentsNavigator";
import IssuesNavigator from "./IssuesNavigator";
import AnnouncementsNavigator from "./AnnouncementsNavigator";
import { useAuthStore } from "../store/authStore";

export type AppTabsParamList = {
  Home: undefined;
  Funds: undefined;
  Payments: undefined;
  Issues: undefined;
  Announcements: undefined;
};

const Tab = createBottomTabNavigator<AppTabsParamList>();

export const AppNavigator = () => {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#192633",
          borderTopWidth: 1,
          borderTopColor: "rgba(255, 255, 255, 0.1)",
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 4,
        },
        tabBarActiveTintColor: "#137fec",
        tabBarInactiveTintColor: "#6B7280",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "400",
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: "Ballina",
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="home" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Funds"
        component={FundsNavigator}
        options={{
          tabBarLabel: "Fondet",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="chart-line" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Payments"
        component={PaymentsNavigator}
        options={{
          tabBarLabel: "Pagesat",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              name="file-document"
              size={24}
              color={color}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Issues"
        component={IssuesNavigator}
        options={{
          tabBarLabel: "Probleme",
          tabBarIcon: ({ color }) => (
            <MaterialIcons name="warning" size={24} color={color} />
          ),
        }}
      />
      {isAdmin && (
        <Tab.Screen
          name="Announcements"
          component={AnnouncementsNavigator}
          options={{
            tabBarLabel: "Njoftimet",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons name="bullhorn" size={24} color={color} />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
};
