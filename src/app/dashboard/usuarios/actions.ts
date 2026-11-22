"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getUserManagementAccess } from "@/lib/supabase/user-management";
import {
  createManagedUserSchema,
  updateManagedUserSchema,
} from "@/lib/validations/user";
import { z } from "zod";

const userIdSchema = z.string().uuid();
export type UserActionResult = { ok: true } | { ok: false; error: string };

export async function createManagedUser(
  input: unknown,
): Promise<UserActionResult> {
  const parsed = createManagedUserSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Revisá los datos.",
    };
  try {
    const access = await getUserManagementAccess();
    if (!access)
      return { ok: false, error: "No tenés permisos para esta acción." };
    const admin = createAdminClient();
    const { data, error } = await admin.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
    });
    if (error || !data.user)
      return {
        ok: false,
        error: error?.message ?? "No pudimos crear el usuario.",
      };
    // Role writes use the authenticated superadmin session and the explicit RLS
    // policy. The service-role key is only used for Auth Admin operations.
    const { error: roleError } = await access.supabase
      .from("admin_users")
      .insert({
        user_id: data.user.id,
        role: parsed.data.role,
      });
    if (roleError) {
      console.error("Could not assign role to newly created user:", roleError);
      const { error: rollbackError } = await admin.auth.admin.deleteUser(
        data.user.id,
      );
      if (rollbackError) {
        console.error(
          "Could not roll back newly created Auth user:",
          rollbackError,
        );
        return {
          ok: false,
          error:
            "No pudimos asignar el rol ni revertir la cuenta. Revisá Auth > Users antes de volver a crearla.",
        };
      }
      return {
        ok: false,
        error: "No pudimos asignar el rol; se revirtió la creación.",
      };
    }
    revalidatePath("/dashboard/usuarios");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "No autorizado.",
    };
  }
}

export async function updateManagedUser(
  input: unknown,
): Promise<UserActionResult> {
  const parsed = updateManagedUserSchema.safeParse(input);
  if (!parsed.success)
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Revisá los datos del usuario.",
    };
  try {
    const access = await getUserManagementAccess();
    if (!access)
      return { ok: false, error: "No tenés permisos para esta acción." };
    if (access.user.id === parsed.data.userId)
      return {
        ok: false,
        error: "No podés editar tu propia cuenta desde esta pantalla.",
      };
    const { data: target, error: lookupError } = await access.supabase
      .from("admin_users")
      .select("role")
      .eq("user_id", parsed.data.userId)
      .maybeSingle();
    if (lookupError || target?.role === "superadmin")
      return { ok: false, error: "No se puede modificar este usuario." };

    const admin = createAdminClient();
    const { data: authTarget, error: authLookupError } =
      await admin.auth.admin.getUserById(parsed.data.userId);
    if (authLookupError || !authTarget.user)
      return { ok: false, error: "No se puede encontrar este usuario." };
    const previousEmail = authTarget.user.email;
    const emailChanged =
      previousEmail?.toLowerCase() !== parsed.data.email.toLowerCase();
    if (emailChanged) {
      const { error: emailError } = await admin.auth.admin.updateUserById(
        parsed.data.userId,
        {
          email: parsed.data.email,
          email_confirm: true,
        },
      );
      if (emailError)
        return {
          ok: false,
          error: "No pudimos actualizar el email. Comprobá que no esté en uso.",
        };
    }

    const { error } = await access.supabase
      .from("admin_users")
      .upsert({ user_id: parsed.data.userId, role: parsed.data.role });
    if (error) {
      console.error("Could not update managed user role:", error);
      if (emailChanged && previousEmail) {
        const { error: rollbackError } = await admin.auth.admin.updateUserById(
          parsed.data.userId,
          {
            email: previousEmail,
            email_confirm: true,
          },
        );
        if (rollbackError) {
          console.error(
            "Could not roll back managed user email:",
            rollbackError,
          );
          return {
            ok: false,
            error:
              "No se pudo guardar el rol y el email pudo haber cambiado. Revisá la cuenta antes de reintentar.",
          };
        }
      }
      return {
        ok: false,
        error: "No pudimos guardar los cambios del usuario.",
      };
    }
    revalidatePath("/dashboard/usuarios");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "No autorizado.",
    };
  }
}

export async function deleteManagedUser(
  userId: string,
): Promise<UserActionResult> {
  const id = userIdSchema.safeParse(userId);
  if (!id.success) return { ok: false, error: "Usuario inválido." };
  try {
    const access = await getUserManagementAccess();
    if (!access)
      return { ok: false, error: "No tenés permisos para esta acción." };
    const { user } = access;
    if (user.id === id.data)
      return { ok: false, error: "No podés eliminar tu propio usuario." };
    const admin = createAdminClient();
    const { data: target, error: lookupError } = await access.supabase
      .from("admin_users")
      .select("role")
      .eq("user_id", id.data)
      .maybeSingle();
    if (lookupError || target?.role === "superadmin")
      return { ok: false, error: "No se puede eliminar este usuario." };
    const { data: authUser, error: authLookupError } =
      await admin.auth.admin.getUserById(id.data);
    if (authLookupError || !authUser.user)
      return { ok: false, error: "No se puede encontrar este usuario." };
    const { error } = await admin.auth.admin.deleteUser(id.data);
    if (error) return { ok: false, error: "No pudimos eliminar el usuario." };
    revalidatePath("/dashboard/usuarios");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "No autorizado.",
    };
  }
}
