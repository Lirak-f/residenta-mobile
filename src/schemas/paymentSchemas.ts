import { z } from "zod";

export const updatePlanPreferenceSchema = z.object({
  planType: z.enum(["MONTHLY", "YEARLY"], {
    errorMap: () => ({
      message: "Lloji i planit duhet të jetë Mujor ose Vjetor",
    }),
  }),
});

export type UpdatePlanPreferenceInput = z.infer<
  typeof updatePlanPreferenceSchema
>;
