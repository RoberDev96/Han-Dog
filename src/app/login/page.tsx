"use client";
import { useRouter } from "next/navigation";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
export default function LoginPage() {
  const router = useRouter();

  return (
    <main className="grid min-h-screen place-items-center bg-(--bg) px-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          router.push("/dashboard");
        }}
        className="w-full max-w-sm rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-xl"
      >
        <h1 className="text-center font-display text-3xl">Han Dog</h1>
        <p className="mb-6 mt-1 text-center text-sm text-(--mut)">
          Acceso al dashboard
        </p>
        <div className="space-y-4">
          <Field label="Email">
            <Input type="email" required placeholder="admin@handog.com" />
          </Field>
          <Field label="Contraseña">
            <Input type="password" required placeholder="••••••••" />
          </Field>
          <Button type="submit" className="w-full">
            Ingresar
          </Button>
        </div>
      </form>
    </main>
  );
}
