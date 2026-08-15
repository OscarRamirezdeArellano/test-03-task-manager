import type { TaskDTO } from "./tasks";
import type { TaskStatus } from "./task-status";

// Cliente tipado para hablar con los API routes desde el navegador.
// Centraliza el manejo de errores para que la UI reciba mensajes limpios.

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseError(res: Response): Promise<never> {
  let message = "Ocurrió un error inesperado.";
  try {
    const data = (await res.json()) as { message?: string };
    if (data?.message) message = data.message;
  } catch {
    // respuesta sin cuerpo JSON
  }
  throw new ApiError(message, res.status);
}

export interface TaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  dueDate?: string | null;
}

export async function createTask(input: TaskInput): Promise<TaskDTO> {
  const res = await fetch("/api/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) return parseError(res);
  return res.json();
}

export async function updateTask(
  id: string,
  patch: Partial<TaskInput>
): Promise<TaskDTO> {
  const res = await fetch(`/api/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) return parseError(res);
  return res.json();
}

export async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
  if (!res.ok && res.status !== 204) return parseError(res);
}

export async function suggestDescription(title: string): Promise<string> {
  const res = await fetch("/api/tasks/suggest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) return parseError(res);
  const data = (await res.json()) as { description: string };
  return data.description;
}
