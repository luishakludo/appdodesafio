import { ProgressBar } from '@/components/pulsegoal/progress-bar'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { calcTotalPoints, clampPercent, countDoneTasks } from '@/lib/pulsegoal/types'

interface StatCardProps {
  label: string
  value: string
  highlight?: boolean
}

function StatCard({ label, value, highlight = false }: StatCardProps) {
  return (
    <article className="surface-tactile flex flex-col gap-1 rounded-xl border border-outline-variant p-gutter-md">
      <span className="font-body text-body-sm text-on-surface-variant">{label}</span>
      <strong
        className={`font-headline text-headline-lg tabular-nums ${highlight ? 'text-primary' : 'text-on-surface'}`}
      >
        {value}
      </strong>
    </article>
  )
}

export function StatsView() {
  const { state } = usePulseGoal()
  const points = calcTotalPoints(state)
  const doneTasks = countDoneTasks(state.tasks)
  const averageProgress = state.goals.length
    ? Math.round(state.goals.reduce((sum, goal) => sum + clampPercent(goal.progress), 0) / state.goals.length)
    : 0

  return (
    <section aria-labelledby="stats-title" className="flex flex-col gap-gutter-lg">
      <div>
        <h1 id="stats-title" className="font-headline text-headline-lg text-on-surface">
          Estatísticas
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant">
          Acompanhe sua evolução de pontos, tarefas e objetivos.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-gutter-md md:grid-cols-4">
        <StatCard label="Pontos Totais" value={String(points)} highlight />
        <StatCard label="Tarefas Feitas" value={`${doneTasks}/${state.tasks.length}`} />
        <StatCard label="Objetivos" value={String(state.goals.length)} />
        <StatCard label="Progresso Médio" value={`${averageProgress}%`} />
      </div>

      <article className="surface-tactile flex flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-lg">
        <div>
          <h2 className="font-title text-title-md text-on-surface">Progresso por objetivo</h2>
          <p className="font-body text-body-sm text-on-surface-variant">Valores carregados do seu painel.</p>
        </div>

        {state.goals.length > 0 ? (
          <div className="flex flex-col gap-gutter-md">
            {state.goals.map((goal) => {
              const progress = clampPercent(goal.progress)
              return (
                <div key={goal.id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="truncate font-body text-body-sm text-on-surface">{goal.name}</span>
                    <span className="shrink-0 font-label text-label-md tabular-nums text-primary">{progress}%</span>
                  </div>
                  <ProgressBar value={progress} label={`Progresso de ${goal.name}`} className="h-2" />
                </div>
              )
            })}
          </div>
        ) : (
          <p className="font-body text-body-md text-on-surface-variant">
            Cadastre um objetivo para ver seu progresso aqui.
          </p>
        )}
      </article>
    </section>
  )
}
