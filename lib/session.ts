import { getServerSession } from "next-auth";
import { authOptions } from "./auth";

/** Sesión del usuario en el servidor (o null). */
export function getSession() {
  return getServerSession(authOptions);
}

/** Id del usuario autenticado, o null si no hay sesión. */
export async function getCurrentUserId(): Promise<string | null> {
  const session = await getSession();
  return session?.user?.id ?? null;
}
