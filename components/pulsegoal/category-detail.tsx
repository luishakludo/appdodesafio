import { useState } from 'react'
import { DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CategoryForm } from '@/components/pulsegoal/category-form'
import { ProgressBar } from '@/components/pulsegoal/progress-bar'
import { TaskForm } from '@/components/pulsegoal/task-form'
import { TaskRow } from '@/components/pulsegoal/task-row'
import { usePulseGoal, useUi } from '@/lib/pulsegoal/store'
import { DEFAULT_CATEGORY_COLOR, getCategoryStats, type TaskCategory } from '@/lib/pulsegoal/types'

interface CategoryDetailProps {
  category: TaskCategory
}

const ICON_BUTTON_CLASS =
  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface-container-high text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

export function CategoryDetail({ category }: CategoryDetailProps) {
  const { state, toggleTask, updateTask, deleteTask, setTaskPriority, reorderTask,     updateCategory, deleteCategory, setCategoryArchived, setCategoryPinned } =
    usePulseGoal()
  const { openCategory } = useUi()
  const [isEditing, setIsEditing] = useState(false)

  const categoryColor = category.color ?? DEFAULT_CATEGORY_COLOR
  const categoryTasks = state.tasks.filter((task) => task.categoryId === category.id)
  const tasks = categoryTasks.filter((task) => !task.done)
  const completedTasks = categoryTasks.filter((task) => task.done)
  const stats = getCategoryStats(state.tasks, category.id)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 280, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const handleReorder = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) reorderTask(String(active.id), String(over.id))
  }
  const canDelete = state.categories.length > 1
  const canArchive = state.categories.filter((item) => !item.archived).length > 1

  const handleDeleteCategory = () => {
    deleteCategory(category.id)
    openCategory(null)
  }

  const handleArchiveCategory = () => {
    setCategoryArchived(category.id, true)
    openCategory(null)
  }

  return (
    <section aria-labelledby="category-title" className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => openCategory(null)}
          aria-label="Voltar para categorias"
          className={ICON_BUTTON_CLASS}
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            arrow_back
          </span>
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-gutter-sm">
          <span
            className="surface-icon-tactile flex h-12 w-12 shrink-0 items-center justify-center rounded-md border"
            style={{ color: categoryColor, borderColor: `${categoryColor}80`, backgroundColor: `${categoryColor}1A` }}
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              {category.icon}
            </span>
          </span>
          <div className="min-w-0">
            <h1 id="category-title" className="truncate font-headline text-headline-lg text-on-surface">
              {category.name}
            </h1>
            <p className="font-body text-body-sm tabular-nums text-on-surface-variant">
              {stats.done} de {stats.total} concluídas
            </p>
          </div>
        </div>

        <div className="flex w-full items-center justify-end gap-2 sm:ml-auto sm:w-auto">
          <button
            type="button"
            onClick={() => setIsEditing((open) => !open)}
            aria-label="Editar categoria"
            aria-expanded={isEditing}
            className={ICON_BUTTON_CLASS}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">edit</span>
          </button>

          <button
            type="button"
            onClick={() => setCategoryPinned(category.id, !category.pinned)}
            aria-label={category.pinned ? 'Desafixar categoria' : 'Fixar categoria no topo'}
            aria-pressed={category.pinned === true}
            title={category.pinned ? 'Desafixar categoria' : 'Fixar categoria no topo'}
            className={ICON_BUTTON_CLASS}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">push_pin</span>
          </button>

          {canArchive && (
            <button
              type="button"
              onClick={handleArchiveCategory}
              aria-label="Arquivar categoria"
              title="Arquivar categoria"
              className={ICON_BUTTON_CLASS}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">archive</span>
            </button>
          )}

          {canDelete && (
            <button
              type="button"
              onClick={handleDeleteCategory}
              aria-label="Excluir categoria"
              title="As tarefas desta categoria serão movidas para outra categoria"
              className={`${ICON_BUTTON_CLASS} hover:text-error`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
            </button>
          )}
        </div>
      </header>

      <ProgressBar value={stats.percent} label={`Progresso de ${category.name}`} className="h-2" accentColor={categoryColor} />

      {isEditing && (
        <CategoryForm
          initial={category}
          submitLabel="Salvar categoria"
          onSubmit={(values) => {
            updateCategory(category.id, values)
            setIsEditing(false)
          }}
          onCancel={() => setIsEditing(false)}
        />
      )}

      <TaskForm categoryId={category.id} />

      {tasks.length === 0 && completedTasks.length === 0 ? (
        <p className="rounded-xl border border-dashed border-outline-variant p-gutter-lg text-center font-body text-body-md text-on-surface-variant">
          Nenhuma tarefa nesta categoria ainda.
        </p>
      ) : tasks.length > 0 ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleReorder}>
          <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
            <ul className="surface-tactile flex flex-col divide-y divide-outline-variant rounded-xl border border-outline-variant px-gutter-md">
              {tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  categories={state.categories}
                  onToggle={toggleTask}
                  onUpdate={updateTask}
                  onDelete={deleteTask}
                  onTogglePriority={setTaskPriority}
                  onReorder={reorderTask}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      ) : null}

      {completedTasks.length > 0 && (
        <details className="rounded-xl border border-outline-variant bg-surface-container-low">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-label text-label-lg text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
            <span>Concluídas ({completedTasks.length})</span>
            <span className="material-symbols-outlined" aria-hidden="true">expand_more</span>
          </summary>
          <ul className="flex flex-col divide-y divide-outline-variant border-t border-outline-variant px-gutter-md">
            {completedTasks.map((task) => (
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
        </details>
      )}
    </section>
  )
}
