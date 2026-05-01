import { z } from "zod";

// Issue Status Enum matching backend
export const IssueStatusEnum = z.enum([
  "NEW",
  "ACCEPTED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
  "AWAITING_FUNDING",
]);

export type IssueStatus = z.infer<typeof IssueStatusEnum>;

// Create Issue Schema
export const createIssueSchema = z.object({
  title: z.string().min(3, "Titulli duhet të jetë të paktën 3 karaktere"),
  notes: z.string().min(10, "Shënimet duhet të jenë të paktën 10 karaktere"),
  buildingId: z.string().min(1, "Ndërtesa është e detyrueshme"),
  apartmentNumber: z.string().optional(),
  isAnonymous: z.boolean(),
});

export type CreateIssueInput = z.infer<typeof createIssueSchema>;

// Update Issue Status Schema
export const updateIssueStatusSchema = z.object({
  status: IssueStatusEnum,
});

export type UpdateIssueStatusInput = z.infer<typeof updateIssueStatusSchema>;
