import React from "react";
import { useRoute, RouteProp } from "@react-navigation/native";
import { AnnouncementsStackParamList } from "../../../navigation/AnnouncementsNavigator";
import { CreateAnnouncementForm } from "./CreateAnnouncementForm";

type CreateAnnouncementRouteProp = RouteProp<
  AnnouncementsStackParamList,
  "CreateAnnouncement"
>;

const CreateAnnouncementScreen = () => {
  const route = useRoute<CreateAnnouncementRouteProp>();
  const announcementId = route.params?.announcementId;

  return <CreateAnnouncementForm announcementId={announcementId} />;
};

export default CreateAnnouncementScreen;
