import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import { queryKeys } from "./queryKeys";
import {
  SubscriptionPlan,
  ActiveSubscription,
  SubscriptionFee,
  PlanType,
} from "../types";

// Get subscription plans for a building
export const useSubscriptionPlans = (buildingId?: string) => {
  return useQuery<SubscriptionPlan[]>({
    queryKey: queryKeys.payments.subscriptionPlans(buildingId ?? "").queryKey,
    queryFn: async () => {
      const response = await apiClient.get(`/api/payments/plans/${buildingId}`);
      return response.data;
    },
    enabled: !!buildingId,
  });
};

// Update subscription plan prices (admin)
export const useUpdatePlanPrices = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      buildingId,
      monthlyPlanPrice,
      yearlyPlanPrice,
    }: {
      buildingId: string;
      monthlyPlanPrice?: number;
      yearlyPlanPrice?: number;
    }) => {
      const response = await apiClient.patch(
        `/api/payments/plans/${buildingId}`,
        { monthlyPlanPrice, yearlyPlanPrice },
      );
      return response.data;
    },
    onSuccess: (_, { buildingId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.subscriptionPlans(buildingId).queryKey,
      });
    },
  });
};

// Get my active subscription
export const useMySubscription = () => {
  return useQuery<ActiveSubscription>({
    queryKey: queryKeys.payments.mySubscription.queryKey,
    queryFn: async () => {
      const response = await apiClient.get("/api/payments/my-subscription");
      return response.data;
    },
  });
};

// Admin: update a resident's subscription plan type
export const useAdminUpdateResidentPlan = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      residentAssignmentId,
      planType,
    }: {
      residentAssignmentId: string;
      planType: PlanType;
    }) => {
      const response = await apiClient.patch(
        `/api/payments/residents/${residentAssignmentId}/subscription`,
        { planType },
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.buildingResidents._def,
      });
    },
  });
};

// Get my fees
export const useMyFees = (includeAllHistory: boolean = false) => {
  return useQuery<SubscriptionFee[]>({
    queryKey: queryKeys.payments.myFees(includeAllHistory).queryKey,
    queryFn: async () => {
      const response = await apiClient.get("/api/payments/my-fees", {
        params: { includeAllHistory },
      });
      return response.data;
    },
  });
};

// Get building fees (admin dashboard)
export const useBuildingFees = (
  buildingId?: string,
  filters?: { status?: string; apartmentNumber?: string },
) => {
  return useQuery<SubscriptionFee[]>({
    queryKey: queryKeys.payments.buildingFees(buildingId ?? "", filters)
      .queryKey,
    queryFn: async () => {
      const response = await apiClient.get(
        `/api/payments/building-fees/${buildingId}`,
        { params: filters },
      );
      return response.data;
    },
    enabled: !!buildingId,
  });
};

// Mark fee as paid (admin) — also refreshes funds so the FundsScreen stays in sync
export const useMarkFeeAsPaid = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      feeId,
      description,
    }: {
      feeId: string;
      description?: string;
    }) => {
      const response = await apiClient.patch(
        `/api/payments/fees/${feeId}/mark-paid`,
        { description },
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.buildingFees._def,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.buildingResidents._def,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.myFees._def,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.funds._def,
      });
    },
  });
};

// Get all building residents with their fees (admin dashboard)
export const useBuildingResidents = (
  buildingId?: string,
  filters?: { status?: string; month?: number; year?: number },
) => {
  return useQuery({
    queryKey: queryKeys.payments.buildingResidents(buildingId ?? "", filters)
      .queryKey,
    queryFn: async () => {
      const response = await apiClient.get(
        `/api/payments/building-residents/${buildingId}`,
        { params: filters },
      );
      return response.data;
    },
    enabled: !!buildingId,
  });
};

// Initialize / repair subscription plans and fees for a building (admin)
export const useInitBuildingSubscriptions = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ buildingId }: { buildingId: string }) => {
      const response = await apiClient.post(`/api/payments/init/${buildingId}`);
      return response.data;
    },
    onSuccess: (_, { buildingId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.subscriptionPlans(buildingId).queryKey,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.buildingResidents._def,
      });
    },
  });
};

// Record payment (admin) — also refreshes funds so the FundsScreen stays in sync
export const useRecordPayment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      feeId,
      description,
    }: {
      feeId: string;
      description?: string;
    }) => {
      const response = await apiClient.patch(
        `/api/payments/fees/${feeId}/mark-paid`,
        { description },
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.buildingResidents._def,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.buildingFees._def,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.payments.myFees._def,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.funds._def,
      });
    },
  });
};
