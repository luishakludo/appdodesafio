import { useState } from 'react'
import { CategoryForm } from '@/components/pulsegoal/category-form'
import { DailyTasksSection } from '@/components/pulsegoal/daily-tasks-section'
import { ProgressBar } from '@/components/pulsegoal/progress-bar'
import { usePulseGoal, useUi } from '@/lib/pulsegoal/store'
import {
  DEFAULT_CATEGORY_COLOR,
  countDoneTasks,
  getCategoryStats,
  type CategoryStats,
  type TaskCategory,
} from '@/lib/pulsegoal/types'

const ICON_BUTTON_CLASS =
  'inline-flex h-9 w-9 items-center justify-center rounded-md font-label text-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary'

export function CategoryOverview() {
  const { state, addCategory, setCategoryArchived, setCategoryPinned, deleteCategory } = usePulseGoal()
  const { openCategory } = useUi()
  const [isCreating, setIsCreating] = useState(false)
  const [showArchived, setShowArchived] = useState(false)

  const activeCategories = state.categories
    .filter((category) => !category.archived)
    .sort((first, second) => Number(second.pinned === true) - Number(first.pinned === true))
  const pinnedCategories = activeCategories.filter((category) => category.pinned === true)
  const unpinnedCategories = activeCategories.filter((category) => category.pinned !== true)
  const archivedCategories = state.categories.filter((category) => category.archived)
  const canDelete = state.categories.length > 1
  const canArchive = activeCategories.length > 1

  const activeIds = new Set(activeCategories.map((category) => category.id))
  const activeTasks = state.tasks.filter((task) => activeIds.has(task.categoryId))
  const doneCount = countDoneTasks(activeTasks)
  const overallPercent = activeTasks.length > 0 ? Math.round((doneCount / activeTasks.length) * 100) : 0

  return (
    <section aria-labelledby="tasks-title" className="flex flex-col items-center gap-gutter-md text-center">
      <header className="flex flex-col items-center gap-gutter-sm">
        <h1 id="tasks-title" className="font-headline text-headline-lg text-on-surface">
          Tarefas
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Organize suas tarefas por área e acompanhe seu progresso.
        </p>
        <p className="font-label text-label-md tabular-nums text-primary">
          {doneCount} de {activeTasks.length} concluídas no total
        </p>
      </header>

      <div className="flex w-full max-w-2xl items-center gap-gutter-md">
        <ProgressBar value={overallPercent} label="Progresso geral das tarefas" className="h-1.5" />
        <span className="font-label text-label-md tabular-nums text-primary">{overallPercent}%</span>
      </div>

      <button
        type="button"
        onClick={() => setIsCreating(true)}
        className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-glow"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          add
        </span>
        <span>Nova categoria</span>
      </button>

      {isCreating && (
        <div className="w-full max-w-md">
          <CategoryForm
            submitLabel="Criar categoria"
            onSubmit={(values) => {
              addCategory(values)
              setIsCreating(false)
            }}
            onCancel={() => setIsCreating(false)}
          />
        </div>
      )}

      {activeCategories.length > 0 ? (
        <div className="flex w-full flex-col gap-gutter-lg">
          {[
            { title: 'Fixadas', categories: pinnedCategories },
            { title: 'Não fixadas', categories: unpinnedCategories },
          ].map(({ title, categories }) => categories.length > 0 && (
            <section key={title} aria-label={title} className="flex flex-col gap-gutter-sm">
              <h2 className="text-left font-headline text-title-md text-on-surface-variant">{title}</h2>
              <ul className="grid w-full grid-cols-2 gap-gutter-md lg:grid-cols-3 2xl:grid-cols-4">
                {categories.map((category) => (
                  <li key={category.id}>
                    <CategoryCard
                      category={category}
                      stats={getCategoryStats(state.tasks, category.id)}
                      canArchive={canArchive}
                      canDelete={canDelete}
                      onOpen={() => openCategory(category.id)}
                      onArchive={() => setCategoryArchived(category.id, true)}
                      onTogglePinned={() => setCategoryPinned(category.id, !category.pinned)}
                      onDelete={() => deleteCategory(category.id)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="surface-tactile w-full max-w-md rounded-xl border border-outline-variant p-gutter-md font-body text-body-md text-on-surface-variant">
          Nenhuma categoria ativa. Crie uma categoria para começar a organizar suas tarefas.
        </p>
      )}

      {archivedCategories.length > 0 && (
        <div className="flex w-full flex-col items-center gap-gutter-md">
          <button
            type="button"
            aria-expanded={showArchived}
            onClick={() => setShowArchived((open) => !open)}
            className="inline-flex items-center gap-2 font-label text-label-lg text-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {showArchived ? 'expand_less' : 'expand_more'}
            </span>
            <span>Arquivadas ({archivedCategories.length})</span>
          </button>

          {showArchived && (
            <ul className="surface-tactile flex w-full flex-col divide-y divide-outline-variant rounded-xl border border-outline-variant">
              {archivedCategories.map((category) => (
                <li key={category.id} className="flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm">
                  <span className="flex min-w-0 items-center gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                      style={{ color: category.color ?? DEFAULT_CATEGORY_COLOR }}
                    >
                      {category.icon}
                    </span>
                    <span className="truncate font-body text-body-md text-on-surface">{category.name}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => setCategoryArchived(category.id, false)}
                      aria-label={`Restaurar categoria ${category.name}`}
                      title="Restaurar"
                      className={ICON_BUTTON_CLASS}
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        unarchive
                      </span>
                    </button>
                    {canDelete && (
                      <ConfirmDeleteButton
                        label={`Excluir categoria ${category.name}`}
                        onConfirm={() => deleteCategory(category.id)}
                      />
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="w-full pt-gutter-md">
        <DailyTasksSection mode="manage" />
      </div>
    </section>
  )
}

interface CategoryCardProps {
  category: TaskCategory
  stats: CategoryStats
  canArchive: boolean
  canDelete: boolean
  onOpen: () => void
  onArchive: () => void
  onTogglePinned: () => void
  onDelete: () => void
}

function CategoryCard({ category, stats, canArchive, canDelete, onOpen, onArchive, onTogglePinned, onDelete }: CategoryCardProps) {
  const color = category.color ?? DEFAULT_CATEGORY_COLOR
  const isPinned = category.pinned === true

  return (
    <article
      className={`surface-tactile flex h-full flex-col items-center gap-gutter-sm rounded-2xl ${isPinned ? 'border-2' : 'border'} border-outline-variant bg-surface-container-low p-gutter-md text-center transition-colors duration-state-change ease-state-change hover:border-primary/50`}
      style={{ borderColor: `${color}99`, backgroundColor: isPinned ? `${color}12` : undefined }}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Abrir tarefas da categoria ${category.name}`}
        className="group flex w-full flex-1 flex-col items-center justify-center gap-gutter-md rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span
          className="surface-icon-tactile flex size-12 items-center justify-center rounded-2xl border border-outline-variant transition-transform duration-state-change ease-state-change group-hover:scale-105"
          style={{ color, backgroundColor: `${color}1A`, borderColor: `${color}80` }}
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            {category.icon}
          </span>
        </span>
        <span className="font-title text-title-md text-on-surface">{category.name}</span>
        {isPinned && (
          <span
            className="inline-flex items-center gap-1 rounded-full border px-2 py-1 font-label text-label-sm"
            style={{ color, borderColor: `${color}66`, backgroundColor: `${color}14` }}
          >
            <span className="material-symbols-outlined" aria-hidden="true">push_pin</span>
            No topo
          </span>
        )}
        <span className="flex w-full max-w-40 items-center gap-gutter-sm">
          <ProgressBar value={stats.percent} label={`Progresso de ${category.name}`} className="h-2" accentColor={color} />
          <span className="min-w-10 text-right font-label text-label-md tabular-nums" style={{ color }}>{stats.percent}%</span>
        </span>
      </button>

      <div className="flex w-full items-center justify-center gap-gutter-sm border-t border-outline-variant pt-1">
          <button
            type="button"
            onClick={onTogglePinned}
            aria-label={isPinned ? `Desafixar categoria ${category.name}` : `Fixar categoria ${category.name}`}
            aria-pressed={isPinned}
            title={isPinned ? 'Desafixar categoria' : 'Fixar categoria no topo'}
            className="surface-btn-tactile inline-flex size-9 items-center justify-center rounded-md border border-outline-variant text-on-surface-variant transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">push_pin</span>
          </button>
          {canArchive && (
            <button
              type="button"
              onClick={onArchive}
              aria-label={`Arquivar categoria ${category.name}`}
              className="surface-btn-tactile inline-flex size-9 items-center justify-center rounded-md border border-outline-variant text-on-surface-variant transition-colors duration-state-change ease-state-change hover:border-primary hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                archive
              </span>
            </button>
          )}
          {canDelete && (
            <ConfirmDeleteButton label={`Excluir categoria ${category.name}`} onConfirm={onDelete} />
          )}
        </div>
    </article>
  )
}

interface ConfirmDeleteButtonProps {
  label: string
  onConfirm: () => void
}

function ConfirmDeleteButton({ label, onConfirm }: ConfirmDeleteButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false)

  if (isConfirming) {
    return (
      <span className="inline-flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={onConfirm}
          aria-label={`Confirmar: ${label}`}
          className="surface-btn-tactile inline-flex size-9 items-center justify-center rounded-md border border-outline-variant text-error transition-colors duration-state-change ease-state-change hover:border-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            check
          </span>
        </button>
        <button
          type="button"
          onClick={() => setIsConfirming(false)}
          aria-label="Cancelar exclusão"
          className="surface-btn-tactile inline-flex size-9 items-center justify-center rounded-md border border-outline-variant text-on-surface-variant transition-colors duration-state-change ease-state-change hover:border-primary hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </span>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setIsConfirming(true)}
      aria-label={label}
      className="surface-btn-tactile inline-flex size-9 items-center justify-center rounded-md border border-outline-variant text-on-surface-variant transition-colors duration-state-change ease-state-change hover:border-error hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
        delete
      </span>
    </button>
  )
}
