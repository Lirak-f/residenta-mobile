import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import { Announcement } from "../types";
import {
  CreateAnnouncementInput,
  UpdateAnnouncementInput,
} from "../schemas/announcementSchemas";

/**
 * Fetch announcements with optional building filter
 */
export const useAnnouncements = (buildingId?: string) => {
  return useQuery<Announcement[]>({
    queryKey: ["announcements", buildingId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (buildingId) params.append("buildingId", buildingId);

      const response = await apiClient.get(
        `/api/announcements${params.toString() ? `?${params.toString()}` : ""}`,
      );
      return response.data;
    },
  });
};

/**
 * Fetch single announcement by ID
 */
export const useAnnouncement = (announcementId: string) => {
  return useQuery<Announcement>({
    queryKey: ["announcement", announcementId],
    queryFn: async () => {
      const response = await apiClient.get(
        `/api/announcements/${announcementId}`,
      );
      return response.data;
    },
    enabled: !!announcementId,
  });
};

/**
 * Create a new announcement
 */
export const useCreateAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAnnouncementInput) => {
      const response = await apiClient.post<Announcement>(
        "/api/announcements",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    },
  });
};

/**
 * Update an existing announcement
 */
export const useUpdateAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      announcementId,
      data,
    }: {
      announcementId: string;
      data: UpdateAnnouncementInput;
    }) => {
      const response = await apiClient.patch<Announcement>(
        `/api/announcements/${announcementId}`,
        data,
      );
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      queryClient.invalidateQueries({ queryKey: ["announcement", data.id] });
    },
  });
};

/**
 * Delete an announcement
 */
export const useDeleteAnnouncement = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (announcementId: string) => {
      const response = await apiClient.delete(
        `/api/announcements/${announcementId}`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    },
  });
};
