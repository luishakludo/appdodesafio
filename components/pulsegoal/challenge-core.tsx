import { usePulseGoal } from '@/lib/pulsegoal/store'
import {
  CHALLENGE_BONUS,
  CHALLENGE_TARGET,
  countDoneTasks,
  getChallengeRingRatio,
} from '@/lib/pulsegoal/types'

const RING_RADIUS = 106
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export function ChallengeCore() {
  const { state } = usePulseGoal()
  const doneTasks = countDoneTasks(state.tasks)
  const completed = doneTasks >= CHALLENGE_TARGET
  const dashOffset = RING_CIRCUMFERENCE * (1 - getChallengeRingRatio(doneTasks))

  return (
    <section
      aria-label="Desafio atual"
      className="flex w-full flex-col items-center justify-center py-gutter-sm md:py-gutter-md"
    >
      <div className="relative flex h-64 w-64 items-center justify-center md:h-72 md:w-72">
        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
          <circle cx="120" cy="120" r={RING_RADIUS} fill="none" strokeWidth="10" className="stroke-ring-track" />
          <circle
            cx="120"
            cy="120"
            r={RING_RADIUS}
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            className="ring-glow stroke-primary transition-all duration-500"
          />
        </svg>

        <div className="challenge-core relative flex h-48 w-48 flex-col items-center justify-center gap-gutter-sm rounded-full border border-outline-variant px-gutter-md text-center md:h-56 md:w-56">
          <span
            className="material-symbols-outlined text-headline-lg text-primary"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 500" }}
            aria-hidden="true"
          >
            verified_user
          </span>

          <h1 className="font-headline text-headline-md text-on-surface">Desafio Atual</h1>

          <p className="text-pretty font-body text-body-sm leading-snug text-on-surface-variant">
            {completed
              ? `Desafio concluído! Você ganhou ${CHALLENGE_BONUS} pontos extras!`
              : `Complete ${CHALLENGE_TARGET} tarefas para ganhar ${CHALLENGE_BONUS} pontos!`}
          </p>

          <span className="surface-btn-tactile inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-4 py-1.5">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              {completed ? 'check' : 'star'}
            </span>
            <span className="font-label text-label-md tabular-nums text-on-surface">+{CHALLENGE_BONUS}</span>
          </span>
        </div>
      </div>
    </section>
  )
}
