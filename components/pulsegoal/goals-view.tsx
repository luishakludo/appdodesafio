import { GoalCard } from '@/components/pulsegoal/goal-card'
import { MusicPlayerBar } from '@/components/pulsegoal/music-player-bar'
import { usePulseGoal, useUi } from '@/lib/pulsegoal/store'
import { usePlayer } from '@/lib/pulsegoal/use-player'

export function GoalsView() {
  const { state, setActiveView, setPrimaryGoal, deleteGoal } = usePulseGoal()
  const { openGoalModal } = useUi()
  const { playingGoalId, toggleGoal, stop } = usePlayer()

  const removeGoal = (goalId: string) => {
    if (playingGoalId === goalId) stop()
    deleteGoal(goalId)
  }

  return (
    <section aria-labelledby="goals-title" className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setActiveView('tarefas')}
            aria-label="Voltar às tarefas"
            className="surface-btn-tactile inline-flex h-10 w-10 items-center justify-center rounded-md border border-outline-variant text-on-surface hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div>
            <h1 id="goals-title" className="font-headline text-headline-lg text-on-surface">
              Meus Objetivos
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant">
              Cadastre fotos, valores e músicas para cada objetivo.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openGoalModal(null)}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 font-label text-label-lg text-on-primary transition-colors duration-state-change ease-state-change hover:bg-primary-glow"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>Novo objetivo</span>
        </button>
      </div>

      <MusicPlayerBar />

      {state.goals.length > 0 ? (
        <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2 lg:grid-cols-3">
          {state.goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              isPrimary={goal.id === state.nextGoalId}
              isPlaying={playingGoalId === goal.id}
              canDelete
              onTogglePlay={() => toggleGoal(goal)}
              onSetPrimary={() => setPrimaryGoal(goal.id)}
              onEdit={() => openGoalModal(goal.id)}
              onDelete={() => removeGoal(goal.id)}
            />
          ))}
        </div>
      ) : (
        <p className="surface-tactile rounded-xl border border-outline-variant p-gutter-md font-body text-body-md text-on-surface-variant">
          Ainda não há objetivos cadastrados nesta conta.
        </p>
      )}
    </section>
  )
}
