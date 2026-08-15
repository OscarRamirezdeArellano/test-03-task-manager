import type { DefaultSession } from "next-auth";

// Aumentamos los tipos de NextAuth para exponer el id del usuario en la sesión
// y en el token JWT. Así `session.user.id` queda tipado en toda la app.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
  }
}
