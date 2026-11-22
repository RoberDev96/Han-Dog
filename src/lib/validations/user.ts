import { z } from "zod";

export const managedUserRoleSchema = z.enum(["admin", "staff"]);

export const createManagedUserSchema = z.object({
  email: z.string().trim().email("Ingresá un email válido").max(254),
  password: z.string().min(8, "Usá al menos 8 caracteres").max(72),
  role: managedUserRoleSchema,
});

export const updateManagedUserSchema = z.object({
  userId: z.string().uuid(),
  email: z.string().trim().email("Ingresá un email válido").max(254),
  role: managedUserRoleSchema,
});

export const editManagedUserFormSchema = createManagedUserSchema
  .omit({ password: true })
  .extend({ userId: z.string().uuid() });

export type CreateManagedUserValues = z.infer<typeof createManagedUserSchema>;
export type EditManagedUserValues = z.infer<typeof editManagedUserFormSchema>;
