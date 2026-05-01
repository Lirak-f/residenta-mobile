import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import FundsScreen from "../screens/Funds/FundsScreen";
import CreateExpenseScreen from "../screens/Funds/CreateExpenseScreen";
import RecurringExpensesScreen from "../screens/Funds/RecurringExpensesScreen";

export type FundsStackParamList = {
  FundsList: undefined;
  CreateExpense: undefined;
  RecurringExpenses: undefined;
};

const Stack = createNativeStackNavigator<FundsStackParamList>();

const FundsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: "#101922",
        },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: {
          fontWeight: "600",
        },
      }}
    >
      <Stack.Screen
        name="FundsList"
        component={FundsScreen}
        options={{ headerTitle: "Fondet" }}
      />
      <Stack.Screen
        name="CreateExpense"
        component={CreateExpenseScreen}
        options={{ headerTitle: "Shto Shpenzim" }}
      />
      <Stack.Screen
        name="RecurringExpenses"
        component={RecurringExpensesScreen}
        options={{ headerTitle: "Shpenzime të Përsëritura" }}
      />
    </Stack.Navigator>
  );
};

export default FundsNavigator;
