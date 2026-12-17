import { TaskRow } from '@/components/pulsegoal/task-row'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { countDoneTasks } from '@/lib/pulsegoal/types'

const PREVIEW_LIMIT = 5

export function DashboardTasksCard() {
  const { state, setActiveView, toggleTask, updateTask, deleteTask, setTaskPriority } = usePulseGoal()
  const priorityTasks = [...state.tasks]
    .filter((task) => task.priority)
    .sort((a, b) => Number(a.done) - Number(b.done))
    .slice(0, PREVIEW_LIMIT)

  return (
    <section
      aria-labelledby="dashboard-tasks-heading"
      className="surface-tactile w-full max-w-md rounded-xl border border-outline-variant bg-surface-container-low p-gutter-md"
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex min-w-0 flex-col">
          <h2 id="dashboard-tasks-heading" className="flex items-center gap-gutter-sm font-headline text-title-md text-on-surface">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              bolt
            </span>
            Para fazer agora
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {priorityTasks.length} {priorityTasks.length === 1 ? 'prioridade' : 'prioridades'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveView('tarefas')}
          className="inline-flex shrink-0 items-center gap-1 rounded-sm font-label text-label-lg text-primary hover:text-primary-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Ver todas
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            chevron_right
          </span>
        </button>
      </header>

      {priorityTasks.length > 0 ? (
        <ul className="mt-gutter-sm divide-y divide-outline-variant">
          {priorityTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              categories={state.categories}
              onToggle={toggleTask}
              onUpdate={updateTask}
              onDelete={deleteTask}
              onTogglePriority={setTaskPriority}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-gutter-sm font-body text-body-md text-on-surface-variant">
          Nenhuma prioridade marcada ainda. Em Tarefas, toque no marcador de bandeira para escolher o que vem primeiro.
        </p>
      )}
    </section>
  )
}
