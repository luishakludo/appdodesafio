import { ProgressBar } from '@/components/pulsegoal/progress-bar'
import { usePulseGoal, useUi } from '@/lib/pulsegoal/store'
import { usePulseGoalMediaUrl } from '@/lib/supabase/use-media-url'
import { DEFAULT_GOAL_IMAGE, clampPercent, formatBRL } from '@/lib/pulsegoal/types'

export function NextGoalCard() {
  const { state } = usePulseGoal()
  const { openGoalModal } = useUi()
  const goal = state.goals.find((item) => item.id === state.nextGoalId) ?? state.goals[0]
  const goalImageUrl = usePulseGoalMediaUrl(goal?.image ?? null)

  if (!goal) {
    return (
      <section className="surface-tactile flex flex-wrap items-center justify-between gap-gutter-md rounded-xl border border-outline-variant p-gutter-md">
        <div>
          <h2 className="font-title text-title-md text-on-surface">Nenhum objetivo cadastrado</h2>
          <p className="font-body text-body-sm text-on-surface-variant">Crie seu primeiro objetivo para acompanhar o progresso.</p>
        </div>
        <button
          type="button"
          onClick={() => openGoalModal(null)}
          className="rounded-md bg-primary px-4 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-glow"
        >
          Criar objetivo
        </button>
      </section>
    )
  }

  const percent = clampPercent(goal.progress)

  return (
    <section
      aria-label="Próxima meta"
      className="surface-tactile flex w-full items-center gap-gutter-md rounded-xl border border-outline-variant p-gutter-md"
    >
      <img
        src={goalImageUrl ?? DEFAULT_GOAL_IMAGE}
        alt={goal.name}
        className="h-20 w-20 shrink-0 rounded-md border border-outline-variant object-cover"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
        <div className="flex items-center gap-1.5 text-primary">
          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
            my_location
          </span>
          <span className="font-label text-label-lg">Próxima meta</span>
        </div>

        <h2 className="truncate font-title text-title-md text-on-surface">{goal.name}</h2>
        <p className="font-body text-body-sm tabular-nums text-on-surface-variant">{formatBRL(goal.targetValue)}</p>

        <div className="mt-1 flex items-center gap-3">
          <ProgressBar value={percent} label={`Progresso de ${goal.name}`} showThumb className="h-2.5" />
          <span className="shrink-0 font-label text-label-md tabular-nums text-primary">{percent}%</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => openGoalModal(goal.id)}
        aria-label="Personalizar próxima meta"
        className="surface-btn-tactile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-base border border-outline-variant text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
          chevron_right
        </span>
      </button>
    </section>
  )
}
