import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import PaymentsScreen from "../screens/Payments/PaymentsScreen";
import PaymentHistoryScreen from "../screens/Payments/PaymentHistoryScreen";
import AdminPaymentDashboardScreen from "../screens/Payments/AdminPaymentDashboardScreen";
import RecordPaymentScreen from "../screens/Payments/RecordPaymentScreen";
import { useAuthStore } from "../store/authStore";
import { ResidentWithFees } from "../types";

export type PaymentsStackParamList = {
  PaymentsList: undefined;
  PaymentHistory: undefined;
  AdminDashboard: undefined;
  RecordPayment: { resident: ResidentWithFees };
};

const Stack = createNativeStackNavigator<PaymentsStackParamList>();

export default function PaymentsNavigator() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAdmin ? (
        <>
          <Stack.Screen
            name="AdminDashboard"
            component={AdminPaymentDashboardScreen}
          />
          <Stack.Screen name="RecordPayment" component={RecordPaymentScreen} />
          <Stack.Screen name="PaymentsList" component={PaymentsScreen} />
          <Stack.Screen
            name="PaymentHistory"
            component={PaymentHistoryScreen}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="PaymentsList" component={PaymentsScreen} />
          <Stack.Screen
            name="PaymentHistory"
            component={PaymentHistoryScreen}
          />
          <Stack.Screen
            name="AdminDashboard"
            component={AdminPaymentDashboardScreen}
          />
          <Stack.Screen name="RecordPayment" component={RecordPaymentScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
