import { ProgressBar } from '@/components/pulsegoal/progress-bar'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { CHALLENGE_BONUS, CHALLENGE_TARGET, calcTotalPoints, clampPercent, countDoneTasks } from '@/lib/pulsegoal/types'

export function ChallengesView() {
  const { state } = usePulseGoal()
  const points = calcTotalPoints(state)
  const doneTasks = countDoneTasks(state.tasks)

  const challenges = [
    {
      title: 'Desafio Atual',
      description: `Complete ${CHALLENGE_TARGET} tarefas para ganhar ${CHALLENGE_BONUS} pontos!`,
      reward: `+${CHALLENGE_BONUS} pts`,
      progress: clampPercent((doneTasks / CHALLENGE_TARGET) * 100),
    },
  ]

  return (
    <section aria-labelledby="challenges-title" className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between gap-gutter-md">
        <div>
          <h1 id="challenges-title" className="font-headline text-headline-lg text-on-surface">
            Desafios
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant">
            Conclua metas diárias e acumule pontos extras.
          </p>
        </div>

        <div className="surface-btn-tactile flex items-center gap-2 rounded-full border border-outline-variant px-4 py-2">
          <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
            star
          </span>
          <span className="font-label text-label-md tabular-nums text-on-surface">{points} pts</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-gutter-md md:grid-cols-2">
        {challenges.map((challenge) => (
          <article
            key={challenge.title}
            className="surface-tactile flex flex-col gap-gutter-sm rounded-xl border border-outline-variant p-gutter-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-headline-md text-primary" aria-hidden="true">
                  verified_user
                </span>
                <h2 className="font-title text-title-md text-on-surface">{challenge.title}</h2>
              </div>
              <span className="rounded-full bg-primary-container px-3 py-1 font-label text-label-md tabular-nums text-on-primary-container">
                {challenge.reward}
              </span>
            </div>

            <p className="font-body text-body-sm text-on-surface-variant">{challenge.description}</p>

            <div className="flex items-center gap-3 pt-1">
              <ProgressBar value={challenge.progress} label={`Progresso: ${challenge.title}`} className="h-2" />
              <span className="font-label text-label-md tabular-nums text-primary">{challenge.progress}%</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
