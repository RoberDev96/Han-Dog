import { z } from "zod";
export const settingsSchema = z.object({
  storeName: z.string().min(2),
  isOpen: z.boolean(),
  paymentCash: z.boolean(),
  paymentTransfer: z.boolean(),
  transferAlias: z.string().optional(),
  whatsapp: z.string().optional(),
});
export type SettingsValues = z.infer<typeof settingsSchema>;
