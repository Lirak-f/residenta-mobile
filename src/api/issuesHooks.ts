import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import { Issue, IssueStatus, UserAssignment } from "../types";
import { CreateIssueInput } from "../schemas/issueSchemas";

// Fetch user's building/apartment assignments
export const useUserAssignments = () => {
  return useQuery<UserAssignment[]>({
    queryKey: ["userAssignments"],
    queryFn: async () => {
      const response = await apiClient.get("/api/buildings/my-assignments");
      return response.data;
    },
  });
};

// Fetch issues with optional filters
export const useIssues = (buildingId?: string, status?: IssueStatus) => {
  return useQuery<Issue[]>({
    queryKey: ["issues", buildingId, status],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (buildingId) params.append("buildingId", buildingId);
      if (status) params.append("status", status);

      const response = await apiClient.get(
        `/api/issues${params.toString() ? `?${params.toString()}` : ""}`,
      );
      return response.data;
    },
  });
};

// Fetch single issue by ID
export const useIssue = (issueId: string) => {
  return useQuery<Issue>({
    queryKey: ["issue", issueId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/issues/${issueId}`);
      return response.data;
    },
    enabled: !!issueId,
  });
};

// Create new issue
export const useCreateIssue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateIssueInput) => {
      const response = await apiClient.post<Issue>("/api/issues", data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate issues queries to refetch
      queryClient.invalidateQueries({ queryKey: ["issues"] });
    },
  });
};

// Update issue status (admin only)
export const useUpdateIssueStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      issueId,
      status,
    }: {
      issueId: string;
      status: IssueStatus;
    }) => {
      const response = await apiClient.patch<Issue>(
        `/api/issues/${issueId}/status`,
        { status },
      );
      return response.data;
    },
    onSuccess: (data) => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      queryClient.invalidateQueries({ queryKey: ["issue", data.id] });
    },
  });
};

// Delete issue (admin only)
export const useDeleteIssue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (issueId: string) => {
      const response = await apiClient.delete(`/api/issues/${issueId}`);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate issues list
      queryClient.invalidateQueries({ queryKey: ["issues"] });
    },
  });
};
