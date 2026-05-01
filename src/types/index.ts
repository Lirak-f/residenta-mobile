export interface User {
  id: string;
  email: string;
  fullName: string;
  role: "RESIDENT" | "ADMIN" | "SUPER_ADMIN";
  createdAt: string;
  emailVerified: boolean;
  administratedBuildings?: Building[];
  residentAssignments?: UserAssignment[];
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface RegisterResponse {
  user: { email: string; fullName: string };
  emailSent: boolean;
}

export interface Building {
  id: string;
  name: string;
  address: string;
}

export type IssueStatus =
  | "NEW"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED"
  | "AWAITING_FUNDING";

export interface Issue {
  id: string;
  buildingId: string;
  apartmentNumber: string | null;
  createdById: string;
  title: string;
  description: string;
  status: IssueStatus;
  isAnonymous: boolean;
  createdAt: string;
  updatedAt: string;
  building?: Building;
  createdBy?: User | null;
}

export interface UserAssignment {
  id: string;
  userId: string;
  buildingId: string;
  apartmentNumber: string | null;
  building: Building;
}

export type AnnouncementType =
  | "GENERAL"
  | "MAINTENANCE"
  | "MEETING"
  | "PAYMENT"
  | "EMERGENCY"
  | "EVENT"
  | "CLEANING"
  | "SECURITY"
  | "UTILITIES"
  | "PARKING";

export interface Announcement {
  id: string;
  buildingId: string;
  createdById: string;
  type: AnnouncementType;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  building?: Building;
  createdBy?: User;
}

// Payment & Subscription Types
export type PlanType = "MONTHLY" | "YEARLY";

export type FeeStatus = "UNPAID" | "PAID";

export interface SubscriptionPlan {
  id: string;
  buildingId: string;
  planType: PlanType;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface ActiveSubscription {
  id: string;
  residentAssignmentId: string;
  buildingId: string;
  planType: PlanType;
  createdAt: string;
  updatedAt: string;
  building?: Building;
  apartmentNumber?: string;
}

export interface SubscriptionFee {
  id: string;
  residentAssignmentId: string;
  buildingId: string;
  planType: PlanType;
  startDate: string;
  endDate: string;
  amount: string;
  status: FeeStatus;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  residentAssignment?: {
    apartmentNumber: string;
    user: User;
  };
}

// Fund Types
export type ExpenseCategory =
  | "MAINTENANCE"
  | "UTILITIES"
  | "CLEANING"
  | "SECURITY"
  | "OTHER";

export type TransactionType = "PAYMENT_IN" | "EXPENSE_OUT";

export interface FundSummary {
  buildingId: string;
  startDate: string;
  endDate: string;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

export interface FundTransaction {
  id: string;
  buildingId: string;
  type: TransactionType;
  amount: number;
  description: string;
  category: ExpenseCategory | null;
  occurredAt: string | null;
  subscriptionFeeId: string | null;
  recurringExpenseId: string | null;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    fullName: string;
  };
  subscriptionFee?: {
    residentAssignment: {
      apartmentNumber: string;
    };
  };
  recurringExpense?: {
    id: string;
    name: string;
  };
}

export interface RecurringExpense {
  id: string;
  buildingId: string;
  category: ExpenseCategory;
  name: string;
  description: string;
  amount: number;
  recurringPattern: string;
  isActive: boolean;
  createdById: string;
  lastGeneratedAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    fullName: string;
  };
}

export interface ResidentWithFees {
  residentAssignment: {
    id: string;
    apartmentNumber: string;
    user: {
      id: string;
      fullName: string;
      email: string;
    };
  };
  activeSubscription: {
    id: string;
    planType: PlanType;
    nextPlanType: string | null;
  } | null;
  currentFee: {
    id: string;
    amount: number;
    startDate: string;
    endDate: string;
    planType: PlanType;
    status: FeeStatus;
    paidAt: string | null;
  } | null;
  feeHistory: Array<{
    id: string;
    amount: number;
    startDate: string;
    endDate: string;
    planType: PlanType;
    status: FeeStatus;
    paidAt: string | null;
  }>;
}

export interface CreateExpenseInput {
  category: ExpenseCategory;
  name: string;
  description?: string;
  amount: number;
  occurredAt?: string;
  isRecurring: boolean;
}
