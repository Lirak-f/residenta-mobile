import { createQueryKeyStore } from "@lukemorales/query-key-factory";
import type { TransactionType, ExpenseCategory } from "../types";

export const queryKeys = createQueryKeyStore({
  funds: {
    summary: (buildingId: string, startDate?: string, endDate?: string) => [
      buildingId,
      startDate,
      endDate,
    ],
    transactions: (
      buildingId: string,
      filters?: {
        type?: TransactionType;
        category?: ExpenseCategory;
        startDate?: string;
        endDate?: string;
      },
    ) => [buildingId, filters],
    recurringExpenses: (buildingId: string) => [buildingId],
  },

  payments: {
    myFees: (includeAllHistory: boolean) => [includeAllHistory],
    mySubscription: null,
    subscriptionPlans: (buildingId: string) => [buildingId],
    buildingFees: (
      buildingId: string,
      filters?: { status?: string; apartmentNumber?: string },
    ) => [buildingId, filters],
    buildingResidents: (buildingId: string, filters?: { status?: string }) => [
      buildingId,
      filters,
    ],
  },
});
