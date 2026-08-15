import { z } from "zod";
import { TASK_STATUSES } from "./task-status";

// ── Auth ────────────────────────────────────────────────────────────────
export const registerSchema = z.object({
  name: z.string().trim().max(80).optional(),
  email: z.string().trim().toLowerCase().email("Email inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(100),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Email inválido"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

// ── Tasks ───────────────────────────────────────────────────────────────
// dueDate llega como string ISO (o null) desde el cliente.
const dueDate = z
  .string()
  .datetime({ offset: true })
  .nullable()
  .optional()
  .or(z.literal("").transform(() => null));

export const taskCreateSchema = z.object({
  title: z.string().trim().min(1, "El título es obligatorio").max(200),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(TASK_STATUSES).default("pendiente"),
  dueDate,
});
export type TaskCreateInput = z.infer<typeof taskCreateSchema>;

// En la edición todos los campos son opcionales, pero debe venir al menos uno.
export const taskUpdateSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    status: z.enum(TASK_STATUSES).optional(),
    dueDate,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "No hay cambios que aplicar",
  });
export type TaskUpdateInput = z.infer<typeof taskUpdateSchema>;
