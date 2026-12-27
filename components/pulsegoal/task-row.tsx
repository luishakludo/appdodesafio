import { useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { TaskDraft } from '@/lib/pulsegoal/store'
import type { Task, TaskCategory } from '@/lib/pulsegoal/types'

interface TaskRowProps {
  task: Task
  categories: TaskCategory[]
  onToggle: (taskId: string) => void
  onUpdate: (taskId: string, draft: TaskDraft) => void
  onDelete: (taskId: string) => void
  onTogglePriority: (taskId: string, priority: boolean) => void
  onReorder?: (taskId: string, beforeTaskId: string) => void
  variant?: 'default' | 'priority'
}

const FIELD_CLASS =
  'w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-primary'
const SWIPE_THRESHOLD = 58

export function TaskRow({ task, categories, onToggle, onUpdate, onDelete, onTogglePriority, onReorder, variant = 'default' }: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [openAction, setOpenAction] = useState<'delete' | 'edit' | null>(null)
  const [title, setTitle] = useState(task.title)
  const [categoryId, setCategoryId] = useState(task.categoryId)
  const startPoint = useRef<{ x: number; y: number } | null>(null)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: !onReorder || task.done,
  })

  const startEditing = () => {
    setTitle(task.title)
    setCategoryId(task.categoryId)
    setOpenAction(null)
    setIsEditing(true)
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedTitle = title.trim().toLocaleUpperCase('pt-BR')
    if (!trimmedTitle) return
    onUpdate(task.id, { title: trimmedTitle, points: task.points, categoryId })
    setIsEditing(false)
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest('[data-gesture-ignore]')) return
    startPoint.current = { x: event.clientX, y: event.clientY }
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!startPoint.current) return
    const dx = event.clientX - startPoint.current.x
    const dy = event.clientY - startPoint.current.y
    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      setOpenAction(dx > 0 ? 'delete' : 'edit')
    }
    startPoint.current = null
  }

  if (isEditing) {
    return (
      <li data-task-id={task.id} className="py-3">
        <form onSubmit={handleSave} className="flex flex-col gap-gutter-sm rounded-xl border border-outline-variant bg-surface-container-low p-3">
          <input
            type="text"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-label="Título da tarefa"
            className={`${FIELD_CLASS} uppercase`}
          />
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            aria-label="Categoria da tarefa"
            className={FIELD_CLASS}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <div className="flex items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="min-h-11 rounded-md border border-outline-variant bg-surface-container-high px-4 py-2 font-label text-label-lg text-on-surface"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-md bg-primary px-4 py-2 font-label text-label-lg text-on-primary hover:bg-primary-glow"
            >
              Salvar
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li
      ref={setNodeRef}
      data-task-id={task.id}
      style={{
        transform: isDragging ? `${CSS.Transform.toString(transform)} scale(1.02)` : CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
      }}
      className={`relative overflow-hidden rounded-xl transition-shadow ${variant === 'priority' ? 'my-0 border border-outline-variant/70 bg-surface-container-low' : 'my-1'} ${isDragging ? 'z-10 scale-[1.02] shadow-lg ring-2 ring-primary/40' : ''}`}
    >
      <div className={`absolute inset-y-0 left-0 flex w-[88px] items-center justify-center bg-error-container text-on-error-container ${openAction === 'delete' ? 'z-10' : ''}`}>
        <button
          type="button"
          onClick={() => {
            onDelete(task.id)
            setOpenAction(null)
          }}
          aria-label={`Excluir tarefa ${task.title}`}
          data-gesture-ignore
          className="flex h-full w-full flex-col items-center justify-center gap-1 font-label text-label-sm"
        >
          <span className="material-symbols-outlined" aria-hidden="true">delete</span>
          Apagar
        </button>
      </div>
      <div className={`absolute inset-y-0 right-0 flex w-[88px] items-center justify-center bg-primary-container text-on-primary-container ${openAction === 'edit' ? 'z-10' : ''}`}>
        <button
          type="button"
          onClick={startEditing}
          aria-label={`Editar tarefa ${task.title}`}
          data-gesture-ignore
          className="flex h-full w-full flex-col items-center justify-center gap-1 font-label text-label-sm"
        >
          <span className="material-symbols-outlined" aria-hidden="true">edit</span>
          Editar
        </button>
      </div>
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => { startPoint.current = null }}
        className={`relative flex items-center transition-transform duration-200 ${variant === 'priority' ? 'min-h-14 gap-2 bg-surface-container-low px-3 py-2' : 'min-h-[68px] gap-3 border-b border-outline-variant bg-surface-container-low px-3 py-2.5'} ${
          openAction === 'delete' ? 'translate-x-[88px]' : openAction === 'edit' ? '-translate-x-[88px]' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => {
            if (openAction) {
              setOpenAction(null)
              return
            }
            onToggle(task.id)
          }}
          onContextMenu={(event) => event.preventDefault()}
          aria-label={task.done ? `Reabrir ${task.title}` : `Concluir ${task.title}`}
          {...(onReorder && !task.done ? attributes : {})}
          {...(onReorder && !task.done ? listeners : {})}
          aria-pressed={task.done}
          className="group flex min-w-0 flex-1 select-none items-center gap-3 rounded-sm py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span
            aria-hidden="true"
            className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full transition-colors ${
              task.done ? 'bg-primary text-on-primary' : 'border-2 border-outline group-hover:border-primary'
            }`}
          >
            {task.done && <span className="material-symbols-outlined text-title-md font-bold" aria-hidden="true">check</span>}
          </span>
          <span className={`min-w-0 break-words font-title text-body-md font-bold leading-relaxed ${task.done ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>
            {task.title}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTogglePriority(task.id, !task.priority)}
          aria-label={task.priority ? `Remover ${task.title} das prioridades` : `Priorizar ${task.title}`}
          aria-pressed={task.priority}
          data-gesture-ignore
          title={task.priority ? 'Remover prioridade' : 'Marcar como prioridade'}
          className={`inline-flex size-9 shrink-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${variant === 'priority' ? 'rounded-lg bg-primary/10 text-primary hover:bg-primary/15' : `rounded-md ${task.priority ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">flag</span>
        </button>
      </div>
    </li>
  )
}
