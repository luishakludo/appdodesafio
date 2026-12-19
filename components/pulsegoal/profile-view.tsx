import { InstallAppCard } from '@/components/pulsegoal/install-app-card'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { calcTotalPoints, getRank } from '@/lib/pulsegoal/types'

export function ProfileView() {
  const { state } = usePulseGoal()
  const points = calcTotalPoints(state)
  const { level, title } = getRank(points)

  return (
    <section aria-labelledby="profile-title" className="flex flex-col gap-gutter-lg">
      <div>
        <h1 id="profile-title" className="font-headline text-headline-lg text-on-surface">
          Perfil
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant">
          Seu resumo pessoal e preferências do painel.
        </p>
      </div>

      <article className="surface-tactile flex flex-col items-start justify-between gap-gutter-md rounded-xl border border-outline-variant p-gutter-lg md:flex-row md:items-center">
        <div className="flex items-center gap-gutter-md">
          <div className="surface-icon-tactile flex h-16 w-16 items-center justify-center rounded-full border border-primary bg-primary-container">
            <span className="material-symbols-outlined text-headline-lg text-primary" aria-hidden="true">
              person
            </span>
          </div>
          <div>
            <h2 className="font-title text-title-md text-on-surface">Meu Painel Pessoal</h2>
            <p className="font-body text-body-sm text-primary">
              Nível {level} • {title}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">Acesso automático sem conta</p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-md">
          <div className="rounded-md border border-outline-variant bg-surface-container-high px-4 py-2">
            <span className="block font-body text-body-sm text-on-surface-variant">Pontuação</span>
            <strong className="font-title text-title-md tabular-nums text-on-surface">{points} pts</strong>
          </div>
        </div>
      </article>

      <InstallAppCard />
    </section>
  )
}
