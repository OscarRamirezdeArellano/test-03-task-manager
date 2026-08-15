import type { TaskDTO } from "./tasks";

/** "14 ago 2026" o "—" si no hay fecha. */
export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

/** Una tarea está vencida si tiene fecha límite pasada y no está completada. */
export function isOverdue(task: TaskDTO, now: number = Date.now()): boolean {
  if (!task.dueDate || task.status === "completada") return false;
  return new Date(task.dueDate).getTime() < now;
}

/** Convierte un ISO a "YYYY-MM-DD" para inputs type="date" (o ""). */
export function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

/** Convierte "YYYY-MM-DD" de un input date a ISO (o null). */
export function fromDateInputValue(value: string): string | null {
  if (!value) return null;
  // Fin del día en UTC para que el ida-y-vuelta con toDateInputValue (que usa
  // la fecha UTC) sea estable y no corra el día por zona horaria.
  return new Date(`${value}T23:59:59.999Z`).toISOString();
}
