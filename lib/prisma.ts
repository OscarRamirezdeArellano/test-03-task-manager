// Singleton del cliente Prisma para evitar múltiples conexiones en desarrollo
// (hot reload) y en funciones serverless.
//
// Prisma 7 ya no lee la URL desde el schema: la conexión de runtime se hace con
// un "driver adapter". Aquí usamos @prisma/adapter-pg (node-postgres), lo que
// hace la app portable a cualquier Postgres (Prisma Postgres, Neon, Supabase…).
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
