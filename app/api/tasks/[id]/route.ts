import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { toTaskDTO } from "@/lib/tasks";
import { taskUpdateSchema } from "@/lib/validation";
import type { TaskStatus } from "@/lib/task-status";

// En Next 16 los params de un route handler son asíncronos.
type Params = { params: Promise<{ id: string }> };

// PATCH /api/tasks/[id] — actualiza una tarea propia (título, estado, etc.).
export async function PATCH(req: Request, { params }: Params) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "No autenticado." }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "JSON inválido." }, { status: 400 });
  }

  const parsed = taskUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Datos inválidos.", errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  // Verificación de propiedad: solo el dueño puede tocar la tarea. Si no existe
  // o es de otro usuario, respondemos 404 (no 403) para no filtrar su existencia.
  const existing = await prisma.task.findFirst({ where: { id, userId } });
  if (!existing) {
    return NextResponse.json({ message: "Tarea no encontrada." }, { status: 404 });
  }

  // Construimos el update solo con los campos presentes.
  const data: {
    title?: string;
    description?: string | null;
    status?: TaskStatus;
    dueDate?: Date | null;
  } = {};
  if (parsed.data.title !== undefined) data.title = parsed.data.title;
  if (parsed.data.description !== undefined)
    data.description = parsed.data.description;
  if (parsed.data.status !== undefined) data.status = parsed.data.status;
  if (parsed.data.dueDate !== undefined)
    data.dueDate = parsed.data.dueDate ? new Date(parsed.data.dueDate) : null;

  const updated = await prisma.task.update({ where: { id }, data });
  return NextResponse.json(toTaskDTO(updated));
}

// DELETE /api/tasks/[id] — elimina una tarea propia.
export async function DELETE(_req: Request, { params }: Params) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "No autenticado." }, { status: 401 });
  }

  const { id } = await params;

  // deleteMany con filtro por userId garantiza que no borres tareas ajenas.
  const result = await prisma.task.deleteMany({ where: { id, userId } });
  if (result.count === 0) {
    return NextResponse.json({ message: "Tarea no encontrada." }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}
