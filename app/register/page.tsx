import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/session";
import { AuthCard } from "@/components/AuthCard";
import { RegisterForm } from "@/components/RegisterForm";

export default async function RegisterPage() {
  if (await getCurrentUserId()) redirect("/dashboard");

  return (
    <AuthCard
      title="Crea tu cuenta"
      subtitle="Organiza tus tareas personales en un solo lugar."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-medium text-accent hover:underline">
            Inicia sesión
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
