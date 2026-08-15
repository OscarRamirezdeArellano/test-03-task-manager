"use client";

import type { TaskDTO } from "@/lib/tasks";
import { STATUS_META, TASK_STATUSES, type TaskStatus } from "@/lib/task-status";
import { formatDate, isOverdue } from "@/lib/date";

interface TaskCardProps {
  task: TaskDTO;
  onEdit: (task: TaskDTO) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDragStart: (id: string) => void;
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onDragStart,
}: TaskCardProps) {
  const overdue = isOverdue(task);

  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart(task.id);
      }}
      className="group flex cursor-grab flex-col gap-2 rounded-xl border border-border bg-card p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <h3
          className={`text-sm font-medium ${
            task.status === "completada" ? "text-muted line-through" : ""
          }`}
        >
          {task.title}
        </h3>
        <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <IconButton label="Editar tarea" onClick={() => onEdit(task)}>
            ✎
          </IconButton>
          <IconButton label="Eliminar tarea" onClick={() => onDelete(task.id)}>
            🗑
          </IconButton>
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-muted">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {task.dueDate && (
          <span
            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs ${
              overdue
                ? "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                : "bg-black/5 text-muted dark:bg-white/10"
            }`}
          >
            {overdue ? "⚠ Vencida" : "🗓"} {formatDate(task.dueDate)}
          </span>
        )}
      </div>

      {/* Selector de estado: alternativa accesible al drag & drop. */}
      <label className="mt-1 flex items-center gap-1.5 text-xs text-muted">
        <span className="sr-only">Cambiar estado</span>
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
          className="w-full rounded-md border border-border bg-background px-1.5 py-1 text-xs text-foreground outline-none focus:border-accent"
        >
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}

function IconButton({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="rounded-md p-1 text-sm text-muted transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10"
    >
      {children}
    </button>
  );
}
