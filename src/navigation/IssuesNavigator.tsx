import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import IssuesScreen from "../screens/Issues/IssuesScreen";
import CreateIssueScreen from "../screens/Issues/CreateIssue/CreateIssueScreen";
import IssueDetailScreen from "../screens/Issues/IssueDetailScreen";

export type IssuesStackParamList = {
  IssuesList: undefined;
  CreateIssue: undefined;
  IssueDetail: { issueId: string };
};

const Stack = createNativeStackNavigator<IssuesStackParamList>();

const IssuesNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="IssuesList" component={IssuesScreen} />
      <Stack.Screen name="CreateIssue" component={CreateIssueScreen} />
      <Stack.Screen name="IssueDetail" component={IssueDetailScreen} />
    </Stack.Navigator>
  );
};

export default IssuesNavigator;
