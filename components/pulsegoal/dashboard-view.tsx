import { DashboardTasksCard } from '@/components/pulsegoal/dashboard-tasks-card'
import { DailyTasksSection } from '@/components/pulsegoal/daily-tasks-section'
import { NextGoalCard } from '@/components/pulsegoal/next-goal-card'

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
      <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.85fr)] lg:items-start">
        <DashboardTasksCard />
        <NextGoalCard />
      </div>
      <DailyTasksSection mode="home" />
    </section>
  )
}
