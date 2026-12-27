import { type FormEvent, useState } from 'react'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { DEFAULT_TASK_POINTS } from '@/lib/pulsegoal/types'

interface TaskFormProps {
  categoryId: string
}

export function TaskForm({ categoryId }: TaskFormProps) {
  const { addTask } = usePulseGoal()
  const [title, setTitle] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedTitle = title.trim().toLocaleUpperCase('pt-BR')
    if (!trimmedTitle) return
    addTask({ title: trimmedTitle, points: DEFAULT_TASK_POINTS, categoryId })
    setTitle('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-2">
      <label className="sr-only" htmlFor={`new-task-${categoryId}`}>Nova tarefa</label>
      <input
        id={`new-task-${categoryId}`}
        type="text"
        required
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Nova tarefa"
        className="min-h-11 min-w-0 flex-1 rounded-lg bg-transparent px-3 font-body text-body-md text-on-surface uppercase placeholder:text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      />
      <button
        type="submit"
        aria-label="Adicionar tarefa"
        className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
      </button>
    </form>
  )
}
