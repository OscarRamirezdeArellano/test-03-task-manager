import { redirect } from "next/navigation";
import { getCurrentUserId } from "@/lib/session";

// La raíz solo enruta: al dashboard si hay sesión, al login si no.
export default async function Home() {
  const userId = await getCurrentUserId();
  redirect(userId ? "/dashboard" : "/login");
}
