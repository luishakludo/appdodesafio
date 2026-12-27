import { usePulseGoal, useUi } from '@/lib/pulsegoal/store'

export function AppHeader() {
  const { setActiveView } = usePulseGoal()
  const { openDrawer } = useUi()

  return (
    <header className="flex items-center justify-between lg:hidden">
      <button
        type="button"
        onClick={openDrawer}
        aria-label="Abrir menu lateral"
        className="surface-btn-tactile inline-flex h-12 w-12 items-center justify-center rounded-md border border-outline-variant text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
          menu
        </span>
      </button>

      <button
        type="button"
        onClick={() => setActiveView('objetivos')}
        aria-label="Meus Objetivos"
        title="Meus Objetivos"
        className="surface-btn-tactile inline-flex h-12 w-12 items-center justify-center rounded-md border border-outline-variant text-on-surface transition-colors duration-state-change ease-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
          image
        </span>
      </button>
    </header>
  )
}
