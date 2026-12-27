import { ChallengeHighlightCard } from '@/components/pulsegoal/challenge-highlight-card'
import { DailyFocusSection } from '@/components/pulsegoal/daily-focus-section'
import { DashboardTasksCard } from '@/components/pulsegoal/dashboard-tasks-card'
import { DailyTasksSection } from '@/components/pulsegoal/daily-tasks-section'

export function DashboardView() {
  return (
    <section aria-labelledby="home-heading" className="flex w-full flex-col gap-gutter-lg">
      <header>
        <p className="font-label text-label-md uppercase tracking-wide text-primary">Seu painel</p>
        <h1 id="home-heading" className="mt-1 font-headline text-headline-lg text-on-surface">
          O que fazer agora
        </h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Deixe o próximo passo sempre à vista.
        </p>
      </header>
      <DailyFocusSection />
      <DashboardTasksCard />
      <ChallengeHighlightCard />
      <DailyTasksSection mode="home" />
    </section>
  )
}
