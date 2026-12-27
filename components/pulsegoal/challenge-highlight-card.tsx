'use client'

import { usePulseGoal } from '@/lib/pulsegoal/store'

function formatDeadline(deadline: string) {
  return new Date(`${deadline}T12:00:00`).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function ChallengeHighlightCard() {
  const { state, setActiveView, toggleChallenge } = usePulseGoal()
  const featuredChallenge = state.challenges.find(
    (challenge) => challenge.id === state.featuredChallengeId && !challenge.completed,
  ) ?? state.challenges.find((challenge) => !challenge.completed)

  return (
    <section
      aria-labelledby="home-challenge-title"
      className="flex w-full flex-col gap-gutter-md rounded-2xl border border-primary/50 bg-primary-container p-gutter-md shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_3px_8px_rgba(0,0,0,0.18)] lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex min-w-0 items-start gap-gutter-sm">
        <span className="surface-icon-tactile flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/15 text-primary">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">local_fire_department</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-label text-label-sm uppercase tracking-wide text-primary">Seu desafio em foco</p>
          {featuredChallenge ? (
            <>
              <h2 id="home-challenge-title" className="mt-0.5 line-clamp-2 text-balance font-headline text-title-md text-on-surface">
                {featuredChallenge.title}
              </h2>
              <p className="mt-1 line-clamp-2 text-pretty font-body text-body-sm leading-relaxed text-on-surface-variant">
                {featuredChallenge.commitment}
              </p>
              {featuredChallenge.deadline && (
                <p className="mt-1 inline-flex items-center gap-1 font-label text-label-sm text-primary">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">event</span>
                  Até {formatDeadline(featuredChallenge.deadline)}
                </p>
              )}
            </>
          ) : (
            <>
              <h2 id="home-challenge-title" className="mt-0.5 text-balance font-headline text-title-md text-on-surface">
                {state.challenges.length > 0 ? 'Desafio cumprido. Qual é o próximo?' : 'Escolha algo que vai te desafiar de verdade.'}
              </h2>
              <p className="mt-1 font-body text-body-sm leading-relaxed text-on-surface-variant">
                Um compromisso seu, no seu ritmo e do seu jeito.
              </p>
            </>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={() => featuredChallenge
          ? void toggleChallenge(featuredChallenge.id)
          : void setActiveView('desafios')}
        aria-label={featuredChallenge ? `Concluir desafio ${featuredChallenge.title}` : 'Criar um desafio'}
        className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 self-stretch rounded-xl border border-success/50 bg-success px-4 font-label text-label-lg text-on-success shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_16px_rgba(34,197,94,0.38)] transition-[transform,box-shadow,background-color] hover:bg-success/90 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_0_20px_rgba(34,197,94,0.5)] active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success focus-visible:ring-offset-2 focus-visible:ring-offset-primary-container lg:w-auto lg:self-center"
      >
        {featuredChallenge ? 'Concluir desafio' : state.challenges.length > 0 ? 'Criar próximo desafio' : 'Criar desafio'}
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          {featuredChallenge ? 'check_circle' : 'arrow_forward'}
        </span>
      </button>
    </section>
  )
}
