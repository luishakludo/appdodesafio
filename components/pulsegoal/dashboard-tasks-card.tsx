import { useState, type FormEvent } from 'react'
import { TaskRow } from '@/components/pulsegoal/task-row'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { DEFAULT_TASK_POINTS } from '@/lib/pulsegoal/types'

const PREVIEW_LIMIT = 5

export function DashboardTasksCard() {
  const { state, setActiveView, toggleTask, updateTask, deleteTask, setTaskPriority, addTask } = usePulseGoal()
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const priorityTasks = state.tasks
    .filter((task) => task.priority && !task.done)
    .slice(0, PREVIEW_LIMIT)
  const defaultCategory = state.categories.find((category) =>
    category.name.trim().toLocaleLowerCase('pt-BR') === 'gerais' && !category.archived,
  )

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalizedTitle = title.trim().toLocaleUpperCase('pt-BR')
    if (!normalizedTitle || !defaultCategory) return
    void addTask({ title: normalizedTitle, points: DEFAULT_TASK_POINTS, categoryId: defaultCategory.id, priority: true })
    setTitle('')
    setIsAdding(false)
  }

  return (
    <section
      aria-labelledby="dashboard-tasks-heading"
      className="surface-tactile w-full rounded-2xl border border-outline-variant/80 bg-surface-container-low p-gutter-md shadow-lg"
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">bolt</span>
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 id="dashboard-tasks-heading" className="font-headline text-title-md text-on-surface">Para fazer agora</h2>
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
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">chevron_right</span>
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

      {isAdding ? (
        defaultCategory ? (
          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="home-quick-task">Nome da tarefa</label>
            <input
              id="home-quick-task"
              autoFocus
              required
              maxLength={120}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={`Nova tarefa em ${defaultCategory.name}`}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface px-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button type="submit" className="min-h-11 rounded-lg bg-primary px-4 font-label text-label-lg text-on-primary hover:bg-primary-glow">
              Adicionar
            </button>
            <button type="button" onClick={() => { setIsAdding(false); setTitle('') }} className="min-h-11 rounded-lg px-3 font-label text-label-md text-on-surface-variant hover:bg-surface-container-high">
              Cancelar
            </button>
          </form>
        ) : (
          <p role="status" className="mt-4 rounded-lg border border-outline-variant p-3 font-body text-body-sm text-on-surface-variant">
            Crie uma categoria, de preferência “Gerais”, na aba Tarefas para adicionar tarefas pela Home.
          </p>
        )
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 font-label text-label-lg text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined" aria-hidden="true">add</span>
          Adicionar tarefa para focar
        </button>
      )}
    </section>
  )
}
