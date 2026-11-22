import { z } from "zod";

export const settingsSchema = z.object({
  storeName: z.string().trim().min(2).max(100),
  isOpen: z.boolean(),
  paymentCash: z.boolean(),
  paymentTransfer: z.boolean(),
  transferAlias: z.string().trim().max(100),
  whatsapp: z.string().trim().max(30),
});
export type SettingsValues = z.infer<typeof settingsSchema>;
