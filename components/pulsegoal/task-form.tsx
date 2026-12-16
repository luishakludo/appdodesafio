import { type FormEvent, useState } from 'react'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { DEFAULT_TASK_POINTS, normalizeTaskPoints, TASK_POINTS_MAX, TASK_POINTS_MIN } from '@/lib/pulsegoal/types'

interface TaskFormProps {
  categoryId: string
}

const FIELD_CLASS =
  'rounded-md border border-outline-variant bg-surface-container-low px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-primary'

export function TaskForm({ categoryId }: TaskFormProps) {
  const { addTask } = usePulseGoal()
  const [title, setTitle] = useState('')
  const [points, setPoints] = useState(String(DEFAULT_TASK_POINTS))

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return
    addTask({ title: trimmedTitle, points: normalizeTaskPoints(Number(points)), categoryId })
    setTitle('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-gutter-sm">
      <input
        type="text"
        required
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Nova tarefa nesta categoria..."
        aria-label="Título da nova tarefa"
        className={`${FIELD_CLASS} min-w-0 flex-1`}
      />
      <input
        type="number"
        min={TASK_POINTS_MIN}
        max={TASK_POINTS_MAX}
        step={5}
        value={points}
        onChange={(event) => setPoints(event.target.value)}
        aria-label="Pontos da nova tarefa"
        className={`${FIELD_CLASS} w-24 shrink-0 tabular-nums`}
      />
      <button
        type="submit"
        aria-label="Adicionar tarefa"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          add
        </span>
      </button>
    </form>
  )
}
