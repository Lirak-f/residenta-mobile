import { z } from "zod";

// Create announcement schema
export const createAnnouncementSchema = z.object({
  type: z.enum(
    [
      "GENERAL",
      "MAINTENANCE",
      "MEETING",
      "PAYMENT",
      "EMERGENCY",
      "EVENT",
      "CLEANING",
      "SECURITY",
      "UTILITIES",
      "PARKING",
    ],
    {
      errorMap: () => ({ message: "Ju lutem zgjidhni llojin e njoftimit" }),
    },
  ),
  title: z
    .string()
    .min(3, "Titulli duhet të ketë të paktën 3 karaktere")
    .max(100, "Titulli nuk duhet të kalojë 100 karaktere"),
  content: z
    .string()
    .min(10, "Përmbajtja duhet të ketë të paktën 10 karaktere")
    .max(5000, "Përmbajtja nuk duhet të kalojë 5000 karaktere"),
  buildingId: z.string().min(1, "Ndërtesa është e detyrueshme"),
});

export type CreateAnnouncementInput = z.infer<typeof createAnnouncementSchema>;

// Update announcement schema
export const updateAnnouncementSchema = z.object({
  type: z
    .enum(
      [
        "GENERAL",
        "MAINTENANCE",
        "MEETING",
        "PAYMENT",
        "EMERGENCY",
        "EVENT",
        "CLEANING",
        "SECURITY",
        "UTILITIES",
        "PARKING",
      ],
      {
        errorMap: () => ({ message: "Ju lutem zgjidhni llojin e njoftimit" }),
      },
    )
    .optional(),
  title: z
    .string()
    .min(3, "Titulli duhet të ketë të paktën 3 karaktere")
    .max(100, "Titulli nuk duhet të kalojë 100 karaktere")
    .optional(),
  content: z
    .string()
    .min(10, "Përmbajtja duhet të ketë të paktën 10 karaktere")
    .max(5000, "Përmbajtja nuk duhet të kalojë 5000 karaktere")
    .optional(),
});

export type UpdateAnnouncementInput = z.infer<typeof updateAnnouncementSchema>;
