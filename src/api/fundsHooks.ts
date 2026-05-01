import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import { queryKeys } from "./queryKeys";
import {
  FundSummary,
  FundTransaction,
  RecurringExpense,
  CreateExpenseInput,
  ExpenseCategory,
  TransactionType,
} from "../types";

// Get fund summary
export const useFundSummary = (
  buildingId?: string,
  startDate?: string,
  endDate?: string,
) => {
  return useQuery<FundSummary>({
    queryKey: queryKeys.funds.summary(buildingId ?? "", startDate, endDate)
      .queryKey,
    queryFn: async () => {
      const response = await apiClient.get(`/api/funds/summary/${buildingId}`, {
        params: { startDate, endDate },
      });
      return response.data;
    },
    enabled: !!buildingId,
  });
};

// Get fund transactions
export const useFundTransactions = (
  buildingId?: string,
  filters?: {
    type?: TransactionType;
    category?: ExpenseCategory;
    startDate?: string;
    endDate?: string;
  },
) => {
  return useQuery<FundTransaction[]>({
    queryKey: queryKeys.funds.transactions(buildingId ?? "", filters).queryKey,
    queryFn: async () => {
      const response = await apiClient.get(
        `/api/funds/transactions/${buildingId}`,
        { params: filters },
      );
      return response.data;
    },
    enabled: !!buildingId,
  });
};

// Get recurring expenses
export const useRecurringExpenses = (buildingId?: string) => {
  return useQuery<RecurringExpense[]>({
    queryKey: queryKeys.funds.recurringExpenses(buildingId ?? "").queryKey,
    queryFn: async () => {
      const response = await apiClient.get(
        `/api/funds/recurring-expenses/${buildingId}`,
      );
      return response.data;
    },
    enabled: !!buildingId,
  });
};

// Create expense — invalidates all fund queries for the building
export const useCreateExpense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      buildingId,
      data,
    }: {
      buildingId: string;
      data: CreateExpenseInput;
    }) => {
      const response = await apiClient.post(
        `/api/funds/expenses/${buildingId}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate the entire "funds" scope — covers summary, transactions, recurringExpenses
      queryClient.invalidateQueries({ queryKey: queryKeys.funds._def });
    },
  });
};

// Update recurring expense — invalidates all fund queries for the building
export const useUpdateRecurringExpense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      expenseId,
      data,
    }: {
      buildingId: string;
      expenseId: string;
      data: Partial<CreateExpenseInput>;
    }) => {
      const response = await apiClient.patch(
        `/api/funds/recurring-expenses/${expenseId}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds._def });
    },
  });
};

// Delete an expense transaction (admin only)
export const useDeleteTransaction = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (transactionId: string) => {
      const response = await apiClient.delete(
        `/api/funds/transactions/${transactionId}`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds._def });
    },
  });
};

// Deactivate recurring expense — invalidates all fund queries for the building
export const useDeactivateRecurringExpense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      expenseId,
    }: {
      buildingId: string;
      expenseId: string;
    }) => {
      const response = await apiClient.patch(
        `/api/funds/recurring-expenses/${expenseId}/deactivate`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.funds._def });
    },
  });
};
