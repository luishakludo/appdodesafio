'use client'

import { AppHeader } from '@/components/pulsegoal/app-header'
import { ChallengesView } from '@/components/pulsegoal/challenges-view'
import { DashboardView } from '@/components/pulsegoal/dashboard-view'
import { GoalFormModal } from '@/components/pulsegoal/goal-form-modal'
import { GoalsView } from '@/components/pulsegoal/goals-view'
import { NavigationDock } from '@/components/pulsegoal/navigation-dock'
import { NavigationDrawer } from '@/components/pulsegoal/navigation-drawer'
import { ProfileView } from '@/components/pulsegoal/profile-view'
import { InvestmentsView } from '@/components/pulsegoal/investments-view'
import { TasksView } from '@/components/pulsegoal/tasks-view'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { PulseGoalProvider } from '@/lib/pulsegoal/user-context'

export function PulseGoalApp() {
  return (
    <PulseGoalProvider>
      <PulseGoalWorkspace />
    </PulseGoalProvider>
  )
}

function PulseGoalWorkspace() {
  const { state, isLoading, error, saveError, clearSaveError } = usePulseGoal()
  if (isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface px-gutter-md">
        <p role="status" className="font-body text-body-md text-on-surface-variant">
          Carregando seus dados do Supabase…
        </p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface px-gutter-md py-gutter-xl">
        <section className="surface-tactile flex w-full max-w-lg flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-lg">
          <span className="material-symbols-outlined text-headline-lg text-primary" aria-hidden="true">
            database
          </span>
          <h1 className="font-headline text-headline-md text-on-surface">O banco ainda não está pronto</h1>
          <p className="font-body text-body-md leading-relaxed text-on-surface-variant">
            Execute o arquivo <code className="font-mono text-on-surface">supabase/schema.sql</code> no SQL Editor do Supabase. Depois, recarregue esta página para carregar os dados da sua conta.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="self-start rounded-md bg-primary px-4 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-glow"
          >
            Tentar novamente
          </button>
        </section>
      </main>
    )
  }

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-surface lg:flex-row">
      <div aria-hidden="true" className="ambient-top-curve pointer-events-none fixed inset-x-0 top-0 z-0 h-56" />
      <div aria-hidden="true" className="ambient-bottom-curve pointer-events-none fixed inset-x-0 bottom-0 z-0 h-44" />

      <NavigationDrawer activeView={state.activeView} />

      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col gap-gutter-lg px-gutter-md pt-gutter-md pb-28 md:max-w-5xl lg:mx-0 lg:min-w-0 lg:max-w-none lg:px-gutter-xl lg:pt-gutter-xl lg:pb-gutter-xl">
        {saveError && (
          <p role="alert" className="flex items-center justify-between gap-3 rounded-md border border-error/50 bg-surface-container-high p-gutter-sm font-body text-body-sm text-error">
            <span>{saveError}</span>
            <button type="button" onClick={clearSaveError} aria-label="Fechar aviso" className="shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
          </p>
        )}
        <AppHeader />

        <main key={state.activeView} className="app-view-enter mx-auto flex w-full max-w-6xl flex-col">
          {state.activeView === 'inicio' && <DashboardView />}
          {state.activeView === 'tarefas' && <TasksView />}
          {state.activeView === 'desafios' && <ChallengesView />}
          {state.activeView === 'estatisticas' && <InvestmentsView />}
          {state.activeView === 'perfil' && <ProfileView />}
          {state.activeView === 'objetivos' && <GoalsView />}
        </main>
      </div>

      <NavigationDock activeView={state.activeView} />
      <GoalFormModal />
    </div>
  )
}
