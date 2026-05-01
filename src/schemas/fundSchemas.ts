import { z } from "zod";

// Schema for the form (uses Date for date picker)
export const createExpenseSchema = z.object({
  category: z.enum(
    ["MAINTENANCE", "UTILITIES", "CLEANING", "SECURITY", "OTHER"],
    {
      errorMap: () => ({
        message: "Kategoria e shpenzimit nuk është e vlefshme",
      }),
    },
  ),
  name: z
    .string()
    .min(3, "Emri duhet të ketë të paktën 3 karaktere")
    .max(100, "Emri nuk mund të kalojë 100 karaktere"),
  description: z
    .string()
    .max(500, "Përshkrimi nuk mund të kalojë 500 karaktere")
    .optional(),
  amount: z
    .number({
      required_error: "Shuma është e detyrueshme",
      invalid_type_error: "Shuma duhet të jetë një numër",
    })
    .positive("Shuma duhet të jetë pozitive"),
  occurredAt: z.date(),
  isRecurring: z.boolean(),
});

export type CreateExpenseFormData = z.infer<typeof createExpenseSchema>;

// Type for API submission (uses string for occurredAt to match backend)
export type CreateExpenseInput = Omit<CreateExpenseFormData, "occurredAt"> & {
  occurredAt?: string;
};
