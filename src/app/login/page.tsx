import { LoginForm } from "@/components/dashboard/LoginForm";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-(--bg) px-4">
      <section className="w-full max-w-sm rounded-3xl border border-(--line) bg-(--card) p-6 shadow-xl">
        <h1 className="text-center font-display text-3xl">Han Dog</h1>
        <p className="mb-6 mt-1 text-center text-sm text-(--mut)">
          Acceso al dashboard
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
