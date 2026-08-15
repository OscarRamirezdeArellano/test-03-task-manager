import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getUserTasks } from "@/lib/tasks";
import { TaskBoard } from "@/components/TaskBoard";
import { SignOutButton } from "@/components/SignOutButton";

// Página protegida: sin sesión, al login. Los datos iniciales se leen en el
// servidor (SSR) y se hidratan en el tablero interactivo.
export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const tasks = await getUserTasks(session.user.id);
  const displayName = session.user.name || session.user.email || "tú";

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-card/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <span
              className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-accent-foreground"
              aria-hidden
            >
              ✓
            </span>
            <div className="leading-tight">
              <p className="font-bold">Mis tareas</p>
              <p className="text-xs text-muted">Hola, {displayName}</p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <TaskBoard initialTasks={tasks} />
      </main>
    </div>
  );
}
