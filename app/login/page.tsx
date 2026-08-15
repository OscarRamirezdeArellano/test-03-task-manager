import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/session";
import { AuthCard } from "@/components/AuthCard";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage() {
  if (await getCurrentUserId()) redirect("/dashboard");

  return (
    <AuthCard
      title="Bienvenido de vuelta"
      subtitle="Inicia sesión para ver tus tareas."
      footer={
        <>
          ¿No tienes cuenta?{" "}
          <Link href="/register" className="font-medium text-accent hover:underline">
            Regístrate
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
