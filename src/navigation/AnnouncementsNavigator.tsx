import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AnnouncementsScreen from "../screens/Announcements/AnnouncementsScreen";
import CreateAnnouncementScreen from "../screens/Announcements/CreateAnnouncement/CreateAnnouncementScreen";
import AnnouncementDetailScreen from "../screens/Announcements/AnnouncementDetailScreen";

export type AnnouncementsStackParamList = {
  AnnouncementsList: undefined;
  CreateAnnouncement: { announcementId?: string };
  AnnouncementDetail: { announcementId: string };
};

const Stack = createNativeStackNavigator<AnnouncementsStackParamList>();

const AnnouncementsNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AnnouncementsList" component={AnnouncementsScreen} />
      <Stack.Screen
        name="CreateAnnouncement"
        component={CreateAnnouncementScreen}
      />
      <Stack.Screen
        name="AnnouncementDetail"
        component={AnnouncementDetailScreen}
      />
    </Stack.Navigator>
  );
};

export default AnnouncementsNavigator;
