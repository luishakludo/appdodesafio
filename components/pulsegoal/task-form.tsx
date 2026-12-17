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
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-gutter-sm rounded-xl border border-outline-variant bg-surface-container-low p-3 sm:flex-nowrap">
      <input
        type="text"
        required
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="O que você quer fazer?"
        aria-label="Título da nova tarefa"
        className={`${FIELD_CLASS} min-w-0 basis-full flex-1 sm:basis-auto`}
      />
      <label className="flex min-h-11 items-center gap-2 rounded-md border border-outline-variant bg-surface-container-high px-3 font-body text-body-sm text-on-surface-variant">
        <span>Pontos</span>
        <input
          type="number"
          min={TASK_POINTS_MIN}
          max={TASK_POINTS_MAX}
          step={5}
          value={points}
          onChange={(event) => setPoints(event.target.value)}
          aria-label="Pontos da nova tarefa"
          className="w-14 bg-transparent text-center font-body text-body-md tabular-nums text-on-surface outline-none"
        />
      </label>
      <button
        type="submit"
        aria-label="Adicionar tarefa"
        className="flex size-11 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          add
        </span>
      </button>
    </form>
  )
}
