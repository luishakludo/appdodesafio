import { ProgressBar } from '@/components/pulsegoal/progress-bar'
import { usePulseGoalMediaUrl } from '@/lib/supabase/use-media-url'
import { DEFAULT_GOAL_IMAGE, clampPercent, formatBRL, type Goal } from '@/lib/pulsegoal/types'

interface GoalCardProps {
  goal: Goal
  isPrimary: boolean
  isPlaying: boolean
  canDelete: boolean
  onTogglePlay: () => void
  onSetPrimary: () => void
  onEdit: () => void
  onDelete: () => void
}

export function GoalCard({
  goal,
  isPrimary,
  isPlaying,
  canDelete,
  onTogglePlay,
  onSetPrimary,
  onEdit,
  onDelete,
}: GoalCardProps) {
  const goalImageUrl = usePulseGoalMediaUrl(goal.image)
  const percent = clampPercent(goal.progress)

  return (
    <article className="surface-tactile flex flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-md">
      <div className="flex items-center gap-gutter-md">
        <img
          src={goalImageUrl ?? DEFAULT_GOAL_IMAGE}
          alt={goal.name}
          className="h-16 w-16 shrink-0 rounded-md border border-outline-variant object-cover"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate font-title text-title-md text-on-surface">{goal.name}</h2>
            {isPrimary && (
              <span className="shrink-0 rounded-full bg-primary-container px-2 py-0.5 font-label text-label-sm text-on-primary-container">
                Principal
              </span>
            )}
          </div>
          <p className="font-body text-body-sm tabular-nums text-on-surface-variant">{formatBRL(goal.targetValue)}</p>

          <div className="mt-1.5 flex items-center gap-2">
            <ProgressBar value={percent} label={`Progresso de ${goal.name}`} className="h-2" />
            <span className="font-label text-label-md tabular-nums text-primary">{percent}%</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant pt-2">
        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-high px-3 py-1.5 font-label text-label-sm text-on-surface hover:border-primary"
        >
          <span className="material-symbols-outlined text-title-sm text-primary" aria-hidden="true">
            {isPlaying ? 'pause' : 'music_note'}
          </span>
          <span>{isPlaying ? 'Pausar' : 'Tocar'}</span>
        </button>

        <div className="flex items-center gap-1.5">
          {!isPrimary && (
            <button
              type="button"
              onClick={onSetPrimary}
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-high px-3 py-1.5 font-label text-label-sm text-on-surface hover:border-primary"
            >
              <span className="material-symbols-outlined text-title-sm text-primary" aria-hidden="true">
                my_location
              </span>
              <span>Tornar principal</span>
            </button>
          )}
          <button
            type="button"
            onClick={onEdit}
            className="rounded-md border border-outline-variant bg-surface-container-high px-3 py-1.5 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={!canDelete}
            aria-label={`Excluir objetivo ${goal.name}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant bg-surface-container-high text-on-surface-variant hover:text-error disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              delete
            </span>
          </button>
        </div>
      </div>
    </article>
  )
}
