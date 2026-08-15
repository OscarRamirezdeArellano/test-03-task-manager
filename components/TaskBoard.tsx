"use client";

import { useMemo, useState } from "react";
import type { TaskDTO } from "@/lib/tasks";
import type { TaskStatus } from "@/lib/task-status";
import {
  createTask,
  updateTask,
  deleteTask,
  type TaskInput,
} from "@/lib/api-client";
import { isOverdue } from "@/lib/date";
import { CreateTaskForm } from "./CreateTaskForm";
import { Filters, type StatusFilter } from "./Filters";
import { KanbanBoard } from "./KanbanBoard";
import { EditTaskDialog } from "./EditTaskDialog";

// Aplica un patch a una tarea considerando solo las claves definidas.
function applyPatch(task: TaskDTO, patch: Partial<TaskInput>): TaskDTO {
  return {
    ...task,
    ...(patch.title !== undefined ? { title: patch.title } : {}),
    ...(patch.description !== undefined
      ? { description: patch.description ?? null }
      : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate ?? null } : {}),
    updatedAt: new Date().toISOString(),
  };
}

export function TaskBoard({ initialTasks }: { initialTasks: TaskDTO[] }) {
  const [tasks, setTasks] = useState<TaskDTO[]>(initialTasks);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<TaskDTO | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  // ── Optimistic CRUD ─────────────────────────────────────────────────
  async function handleCreate(input: TaskInput) {
    const temp: TaskDTO = {
      id: `temp-${crypto.randomUUID()}`,
      title: input.title,
      description: input.description ?? null,
      status: input.status ?? "pendiente",
      dueDate: input.dueDate ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTasks((prev) => [temp, ...prev]);
    try {
      const created = await createTask(input);
      setTasks((prev) => prev.map((t) => (t.id === temp.id ? created : t)));
    } catch (err) {
      setTasks((prev) => prev.filter((t) => t.id !== temp.id));
      throw err; // el formulario muestra el mensaje
    }
  }

  async function handleUpdate(id: string, patch: Partial<TaskInput>) {
    let snapshot: TaskDTO[] = [];
    setTasks((prev) => {
      snapshot = prev;
      return prev.map((t) => (t.id === id ? applyPatch(t, patch) : t));
    });
    try {
      const updated = await updateTask(id, patch);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (err) {
      setTasks(snapshot); // revertir
      throw err;
    }
  }

  function handleStatusChange(id: string, status: TaskStatus) {
    setBanner(null);
    handleUpdate(id, { status }).catch((err) =>
      setBanner(err instanceof Error ? err.message : "No se pudo actualizar.")
    );
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta tarea?")) return;
    setBanner(null);
    let snapshot: TaskDTO[] = [];
    setTasks((prev) => {
      snapshot = prev;
      return prev.filter((t) => t.id !== id);
    });
    try {
      await deleteTask(id);
    } catch (err) {
      setTasks(snapshot);
      setBanner(err instanceof Error ? err.message : "No se pudo eliminar.");
    }
  }

  // ── Derivados ───────────────────────────────────────────────────────
  const overdueCount = useMemo(
    () => tasks.filter((t) => isOverdue(t)).length,
    [tasks]
  );

  const counts = useMemo(
    () => ({
      all: tasks.length,
      pendiente: tasks.filter((t) => t.status === "pendiente").length,
      en_progreso: tasks.filter((t) => t.status === "en_progreso").length,
      completada: tasks.filter((t) => t.status === "completada").length,
    }),
    [tasks]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (overdueOnly && !isOverdue(task)) return false;
      if (term && !task.title.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [tasks, statusFilter, overdueOnly, search]);

  return (
    <div className="flex flex-col gap-6">
      <CreateTaskForm onCreate={handleCreate} />

      {overdueCount > 0 && !overdueOnly && (
        <button
          type="button"
          onClick={() => setOverdueOnly(true)}
          className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-left text-sm text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
        >
          ⚠ Tienes <strong>{overdueCount}</strong>{" "}
          {overdueCount === 1 ? "tarea vencida" : "tareas vencidas"}. Toca para
          verlas.
        </button>
      )}

      <Filters
        status={statusFilter}
        onStatusChange={setStatusFilter}
        overdueOnly={overdueOnly}
        onOverdueChange={setOverdueOnly}
        search={search}
        onSearchChange={setSearch}
        counts={counts}
        overdueCount={overdueCount}
      />

      {banner && (
        <p
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
        >
          {banner}
        </p>
      )}

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <p className="text-4xl" aria-hidden>
            📝
          </p>
          <p className="mt-2 font-medium">Aún no tienes tareas</p>
          <p className="text-sm text-muted">
            Crea tu primera tarea con el formulario de arriba.
          </p>
        </div>
      ) : (
        <KanbanBoard
          tasks={filtered}
          onEdit={setEditing}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
        />
      )}

      {editing && (
        <EditTaskDialog
          task={editing}
          onClose={() => setEditing(null)}
          onSave={handleUpdate}
        />
      )}
    </div>
  );
}
