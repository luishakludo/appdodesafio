import { type FormEvent, type PointerEvent as ReactPointerEvent, useRef, useState } from 'react'
import type { TaskDraft } from '@/lib/pulsegoal/store'
import { normalizeTaskPoints, TASK_POINTS_MAX, TASK_POINTS_MIN, type Task, type TaskCategory } from '@/lib/pulsegoal/types'

interface TaskRowProps {
  task: Task
  categories: TaskCategory[]
  onToggle: (taskId: string) => void
  onUpdate: (taskId: string, draft: TaskDraft) => void
  onDelete: (taskId: string) => void
  onTogglePriority: (taskId: string, priority: boolean) => void
  onReorder?: (taskId: string, beforeTaskId: string) => void
}

const FIELD_CLASS =
  'w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:ring-primary'
const SWIPE_THRESHOLD = 58
const HOLD_DELAY = 480

export function TaskRow({ task, categories, onToggle, onUpdate, onDelete, onTogglePriority, onReorder }: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [openAction, setOpenAction] = useState<'delete' | 'edit' | null>(null)
  const [isReordering, setIsReordering] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [points, setPoints] = useState(String(task.points))
  const [categoryId, setCategoryId] = useState(task.categoryId)
  const startPoint = useRef<{ x: number; y: number } | null>(null)
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const heldForPriority = useRef(false)
  const reorderStarted = useRef(false)

  const startEditing = () => {
    setTitle(task.title)
    setPoints(String(task.points))
    setCategoryId(task.categoryId)
    setOpenAction(null)
    setIsEditing(true)
  }

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return
    onUpdate(task.id, { title: trimmedTitle, points: normalizeTaskPoints(Number(points)), categoryId })
    setIsEditing(false)
  }

  const clearHold = () => {
    if (holdTimer.current) clearTimeout(holdTimer.current)
    holdTimer.current = null
  }

  const handlePointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest('[data-gesture-ignore]')) return
    startPoint.current = { x: event.clientX, y: event.clientY }
    heldForPriority.current = false
    clearHold()
    holdTimer.current = setTimeout(() => {
      heldForPriority.current = true
      onTogglePriority(task.id, !task.priority)
    }, HOLD_DELAY)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!startPoint.current) return
    const dx = event.clientX - startPoint.current.x
    const dy = event.clientY - startPoint.current.y
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) clearHold()
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    clearHold()
    if (reorderStarted.current) {
      reorderStarted.current = false
      const source = event.currentTarget.closest('[data-task-id]')
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-task-id]')
      const targetId = target?.getAttribute('data-task-id')
      if (source && targetId && targetId !== task.id) onReorder?.(task.id, targetId)
      setIsReordering(false)
      return
    }
    if (!startPoint.current) return
    const dx = event.clientX - startPoint.current.x
    const dy = event.clientY - startPoint.current.y
    if (!heldForPriority.current && Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      heldForPriority.current = true
      setOpenAction(dx > 0 ? 'delete' : 'edit')
    }
    startPoint.current = null
  }

  const handleTaskToggle = () => {
    if (heldForPriority.current) {
      heldForPriority.current = false
      return
    }
    if (openAction) {
      setOpenAction(null)
      return
    }
    onToggle(task.id)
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
      data-task-id={task.id}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative my-1 overflow-hidden rounded-xl transition-colors ${isReordering ? 'bg-primary-container' : ''}`}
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
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative flex min-h-[68px] touch-pan-y items-center gap-2.5 border-b border-outline-variant bg-surface-container-low px-2 py-2.5 transition-transform duration-200 sm:gap-3 sm:px-3 ${
          openAction === 'delete' ? 'translate-x-[88px]' : openAction === 'edit' ? '-translate-x-[88px]' : ''
        }`}
      >
        <button
          type="button"
          onClick={handleTaskToggle}
          onContextMenu={(event) => event.preventDefault()}
          aria-pressed={task.done}
          aria-label={task.done ? `Reabrir ${task.title}` : `Concluir ${task.title}`}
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
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className={`break-words font-body text-body-md leading-snug ${task.done ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>
              {task.title}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {task.priority ? 'Prioridade' : 'Toque para concluir · segure para priorizar'}
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <span
            className={`whitespace-nowrap rounded-full border px-2.5 py-1 font-label text-label-sm tabular-nums sm:px-3 sm:text-label-md ${
              task.done
                ? 'border-outline-variant bg-surface-container-high text-on-surface-variant line-through'
                : 'border-outline-variant bg-primary-container text-on-primary-container'
            }`}
          >
            +{task.points} pts
          </span>
          <button
            type="button"
            onClick={() => onTogglePriority(task.id, !task.priority)}
            aria-label={task.priority ? `Remover ${task.title} das prioridades` : `Priorizar ${task.title}`}
            aria-pressed={task.priority}
            data-gesture-ignore
            title="Toque para alternar prioridade; segure a tarefa para priorizar"
            className={`inline-flex size-9 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${task.priority ? 'text-primary' : 'text-on-surface-variant hover:text-primary'}`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">flag</span>
          </button>
          {onReorder && (
            <button
              type="button"
              aria-label={`Arrastar para reorganizar ${task.title}`}
              data-gesture-ignore
              title="Segure e arraste para reorganizar"
              onPointerDown={(event) => {
                event.preventDefault()
                event.currentTarget.setPointerCapture(event.pointerId)
                reorderStarted.current = true
                setIsReordering(true)
              }}
              className="inline-flex size-9 touch-none items-center justify-center rounded-md text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">drag_indicator</span>
            </button>
          )}
        </div>
      </div>
    </li>
  )
}
