import { prisma } from "./prisma";
import type { TaskStatus } from "./task-status";

// DTO serializable que consume el cliente: las fechas van como ISO string,
// igual que en las respuestas JSON de la API. Así el tipo es el mismo venga de
// SSR o de un fetch.
export interface TaskDTO {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

type PrismaTask = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export function toTaskDTO(task: PrismaTask): TaskDTO {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status as TaskStatus,
    dueDate: task.dueDate ? task.dueDate.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

/** Tareas del usuario, más recientes primero. */
export async function getUserTasks(userId: string): Promise<TaskDTO[]> {
  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return tasks.map(toTaskDTO);
}
