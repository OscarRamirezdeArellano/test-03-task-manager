import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { getUserTasks, toTaskDTO } from "@/lib/tasks";
import { taskCreateSchema } from "@/lib/validation";

// GET /api/tasks — lista las tareas del usuario autenticado.
export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "No autenticado." }, { status: 401 });
  }

  const tasks = await getUserTasks(userId);
  return NextResponse.json(tasks);
}

// POST /api/tasks — crea una tarea para el usuario autenticado.
export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "No autenticado." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "JSON inválido." }, { status: 400 });
  }

  const parsed = taskCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Datos inválidos.", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const { title, description, status, dueDate } = parsed.data;
  const task = await prisma.task.create({
    data: {
      title,
      description: description || null,
      status,
      dueDate: dueDate ? new Date(dueDate) : null,
      userId, // el dueño siempre es el usuario de la sesión, nunca del body
    },
  });

  return NextResponse.json(toTaskDTO(task), { status: 201 });
}
