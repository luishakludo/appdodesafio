import { type FormEvent, useState } from 'react'
import type { TaskDraft } from '@/lib/pulsegoal/store'
import { normalizeTaskPoints, TASK_POINTS_MAX, TASK_POINTS_MIN, type Task, type TaskCategory } from '@/lib/pulsegoal/types'

interface TaskRowProps {
  task: Task
  categories: TaskCategory[]
  onToggle: (taskId: string) => void
  onUpdate: (taskId: string, draft: TaskDraft) => void
  onDelete: (taskId: string) => void
  onTogglePriority: (taskId: string, priority: boolean) => void
}

const FIELD_CLASS =
  'w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-primary'

export function TaskRow({ task, categories, onToggle, onUpdate, onDelete, onTogglePriority }: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [points, setPoints] = useState(String(task.points))
  const [categoryId, setCategoryId] = useState(task.categoryId)

  const startEditing = () => {
    setTitle(task.title)
    setPoints(String(task.points))
    setCategoryId(task.categoryId)
    setIsEditing(true)
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return
    onUpdate(task.id, { title: trimmedTitle, points: normalizeTaskPoints(Number(points)), categoryId })
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <li className="py-3">
        <form onSubmit={handleSave} className="flex flex-col gap-gutter-sm">
          <input
            type="text"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-label="Título da tarefa"
            className={FIELD_CLASS}
          />
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <input
              type="number"
              min={TASK_POINTS_MIN}
              max={TASK_POINTS_MAX}
              step={5}
              value={points}
              onChange={(event) => setPoints(event.target.value)}
              aria-label="Pontos da tarefa"
              className={`${FIELD_CLASS} w-24 tabular-nums`}
            />
            <select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              aria-label="Categoria da tarefa"
              className={`${FIELD_CLASS} min-w-0 flex-1`}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-md border border-outline-variant bg-surface-container-high px-4 py-2 font-label text-label-lg text-on-surface"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-primary px-4 py-2 font-label text-label-lg text-on-primary hover:bg-primary-glow"
            >
              Salvar
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-pressed={task.done}
        className="group flex min-w-0 flex-1 items-center gap-3 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span
          aria-hidden="true"
          className={`task-check-recessed inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
            task.done ? 'bg-primary text-on-primary' : 'border-2 border-outline group-hover:border-primary'
          }`}
        >
          {task.done && (
            <span className="material-symbols-outlined text-title-md font-bold" aria-hidden="true">
              check
            </span>
          )}
        </span>
        <span
          className={`truncate font-body text-body-md ${
            task.done ? 'text-on-surface-variant line-through' : 'text-on-surface'
          }`}
        >
          {task.title}
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-1.5">
        <span
          className={`rounded-full border px-3 py-1 font-label text-label-md tabular-nums ${
            task.done
              ? 'border-outline-variant bg-surface-container-low text-on-surface-variant line-through'
              : 'border-outline-variant bg-primary-container text-on-primary-container'
          }`}
        >
          +{task.points} pts
        </span>

        <button
          type="button"
          onClick={() => onTogglePriority(task.id, !task.priority)}
          aria-label={task.priority ? `Remover ${task.title} das prioridades` : `Marcar ${task.title} para fazer agora`}
          aria-pressed={task.priority}
          title={task.priority ? 'Remover das prioridades' : 'Fazer agora'}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${task.priority ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            flag
          </span>
        </button>

        <button
          type="button"
          onClick={startEditing}
          aria-label={`Editar tarefa ${task.title}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-on-surface-variant hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            edit
          </span>
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Excluir tarefa ${task.title}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-on-surface-variant hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            delete
          </span>
        </button>
      </div>
    </li>
  )
}
