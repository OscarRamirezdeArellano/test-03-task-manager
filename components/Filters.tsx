"use client";

import { TASK_STATUSES, STATUS_META, type TaskStatus } from "@/lib/task-status";

export type StatusFilter = TaskStatus | "all";

interface FiltersProps {
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  overdueOnly: boolean;
  onOverdueChange: (value: boolean) => void;
  search: string;
  onSearchChange: (value: string) => void;
  counts: Record<StatusFilter, number>;
  overdueCount: number;
}

export function Filters({
  status,
  onStatusChange,
  overdueOnly,
  onOverdueChange,
  search,
  onSearchChange,
  counts,
  overdueCount,
}: FiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip active={status === "all"} onClick={() => onStatusChange("all")}>
        Todas <Count>{counts.all}</Count>
      </Chip>
      {TASK_STATUSES.map((s) => (
        <Chip key={s} active={status === s} onClick={() => onStatusChange(s)}>
          {STATUS_META[s].label} <Count>{counts[s]}</Count>
        </Chip>
      ))}

      <button
        type="button"
        onClick={() => onOverdueChange(!overdueOnly)}
        aria-pressed={overdueOnly}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
          overdueOnly
            ? "border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"
            : "border-border bg-card text-foreground hover:border-accent"
        }`}
      >
        Vencidas
        {overdueCount > 0 && (
          <span className="rounded-full bg-rose-500 px-1.5 text-xs text-white">
            {overdueCount}
          </span>
        )}
      </button>

      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Buscar…"
        aria-label="Buscar tareas por título"
        className="ml-auto w-40 rounded-lg border border-border bg-card px-3 py-1.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30"
      />
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
        active
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-card text-foreground hover:border-accent"
      }`}
    >
      {children}
    </button>
  );
}

function Count({ children }: { children: React.ReactNode }) {
  return <span className="text-xs opacity-70">{children}</span>;
}
