import { TaskRow } from '@/components/pulsegoal/task-row'
import { usePulseGoal } from '@/lib/pulsegoal/store'

const PREVIEW_LIMIT = 5

export function DashboardTasksCard() {
  const { state, setActiveView, toggleTask, updateTask, deleteTask, setTaskPriority } = usePulseGoal()
  const priorityTasks = state.tasks
    .filter((task) => task.priority && !task.done)
    .slice(0, PREVIEW_LIMIT)

  return (
    <section
      aria-labelledby="dashboard-tasks-heading"
      className="surface-tactile w-full max-w-md rounded-2xl border border-outline-variant/80 bg-surface-container-low p-gutter-md shadow-lg"
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              bolt
            </span>
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 id="dashboard-tasks-heading" className="font-headline text-title-md text-on-surface">
              Para fazer agora
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {priorityTasks.length} {priorityTasks.length === 1 ? 'prioridade ativa' : 'prioridades ativas'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveView('tarefas')}
          className="inline-flex min-h-10 shrink-0 items-center gap-0.5 rounded-lg px-2 font-label text-label-lg text-primary transition-colors hover:bg-primary/10 hover:text-primary-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Ver todas
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            chevron_right
          </span>
        </button>
      </header>

      {priorityTasks.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-2">
          {priorityTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              categories={state.categories}
              onToggle={toggleTask}
              onUpdate={updateTask}
              onDelete={deleteTask}
              onTogglePriority={setTaskPriority}
              variant="priority"
            />
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-outline-variant px-4 py-5 text-center font-body text-body-md text-on-surface-variant">
          Sem prioridades por enquanto.
        </p>
      )}
    </section>
  )
}
