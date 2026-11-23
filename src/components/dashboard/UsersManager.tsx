"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import {
  createManagedUser,
  deleteManagedUser,
  updateManagedUser,
} from "@/app/dashboard/usuarios/actions";
import { STORE_TIME_ZONE } from "@/lib/timezone";
import {
  createManagedUserSchema,
  editManagedUserFormSchema,
  type CreateManagedUserValues,
  type EditManagedUserValues,
} from "@/lib/validations/user";

type ManagedUser = {
  id: string;
  email: string;
  createdAt: string;
  role: string | null;
};

const userCreatedAtFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeZone: STORE_TIME_ZONE,
});

export function UsersManager({ users }: { users: ManagedUser[] }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const createForm = useForm<CreateManagedUserValues>({
    resolver: zodResolver(createManagedUserSchema),
    defaultValues: { email: "", password: "", role: "staff" },
  });
  const editForm = useForm<EditManagedUserValues>({
    resolver: zodResolver(editManagedUserFormSchema),
  });

  async function create(values: CreateManagedUserValues) {
    setBusy(true);
    setMessage("");
    try {
      const result = await createManagedUser(values);
      setMessage(result.ok ? "Usuario creado correctamente." : result.error);
      if (result.ok) {
        createForm.reset({ email: "", password: "", role: "staff" });
        setCreateOpen(false);
      }
    } finally {
      setBusy(false);
    }
  }

  async function edit(values: EditManagedUserValues) {
    if (!editing) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await updateManagedUser(values);
      setMessage(
        result.ok ? "Usuario actualizado correctamente." : result.error,
      );
      if (result.ok) setEditing(null);
    } finally {
      setBusy(false);
    }
  }

  async function remove(user: ManagedUser) {
    if (
      !window.confirm(
        `¿Eliminar la cuenta ${user.email}? Esta acción no se puede deshacer.`,
      )
    )
      return;
    setBusy(true);
    setMessage("");
    const result = await deleteManagedUser(user.id);
    setMessage(result.ok ? "Usuario eliminado." : result.error);
    setBusy(false);
  }

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] p-4">
          <h2 className="font-display text-lg">Usuarios del equipo</h2>
          <Button
            type="button"
            onClick={() => {
              setMessage("");
              setCreateOpen(true);
            }}
          >
            <Plus size={17} />
            Crear usuario
          </Button>
        </div>
        {message && (
          <p
            role="status"
            className="border-b border-[var(--line)] px-4 py-3 text-sm text-[var(--mut)]"
          >
            {message}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-[var(--bg)] text-[var(--mut)]">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="py-3">Rol</th>
                <th className="py-3">Alta</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-[var(--line)]">
                  <td className="px-4 py-3 font-bold">{user.email}</td>
                  <td className="py-3">
                    {user.role === "superadmin"
                      ? "Superadmin"
                      : (user.role ?? "Sin rol")}
                  </td>
                  <td className="py-3">
                    {userCreatedAtFormatter.format(new Date(user.createdAt))}
                  </td>
                  <td className="px-4 py-3">
                    {user.role !== "superadmin" && (
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={busy}
                          onClick={() => {
                            setMessage("");
                            editForm.reset({
                              userId: user.id,
                              email: user.email,
                              role: user.role === "admin" ? "admin" : "staff",
                            });
                            setEditing(user);
                          }}
                        >
                          <Pencil size={15} />
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          disabled={busy}
                          onClick={() => void remove(user)}
                        >
                          <Trash2 size={15} />
                          Eliminar
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <p className="p-5 text-sm text-[var(--mut)]">
              No hay usuarios registrados.
            </p>
          )}
        </div>
      </Card>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Crear usuario"
      >
        <form onSubmit={createForm.handleSubmit(create)} className="grid gap-4">
          <Field
            label="Email"
            error={createForm.formState.errors.email?.message}
          >
            <Input
              type="email"
              autoComplete="email"
              {...createForm.register("email")}
            />
          </Field>
          <Field
            label="Contraseña (mínimo 8 caracteres)"
            error={createForm.formState.errors.password?.message}
          >
            <Input
              type="password"
              autoComplete="new-password"
              {...createForm.register("password")}
            />
          </Field>
          <Field label="Rol" error={createForm.formState.errors.role?.message}>
            <Select {...createForm.register("role")}>
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </Select>
          </Field>
          <Button
            type="submit"
            disabled={busy || createForm.formState.isSubmitting}
          >
            {busy ? "Creando…" : "Crear usuario"}
          </Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Editar usuario"
      >
        {editing && (
          <form
            key={editing.id}
            onSubmit={editForm.handleSubmit(edit)}
            className="grid gap-4"
          >
            <input type="hidden" {...editForm.register("userId")} />
            <Field
              label="Email"
              error={editForm.formState.errors.email?.message}
            >
              <Input
                type="email"
                autoComplete="email"
                {...editForm.register("email")}
              />
            </Field>
            <Field label="Rol" error={editForm.formState.errors.role?.message}>
              <Select {...editForm.register("role")}>
                <option value="" disabled>
                  Seleccioná un rol
                </option>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </Select>
            </Field>
            <Button
              type="submit"
              disabled={busy || editForm.formState.isSubmitting}
            >
              {busy ? "Guardando…" : "Guardar cambios"}
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
