import { DRAWER_ITEMS, isViewDisabled } from '@/lib/pulsegoal/navigation'
import { usePulseGoal, useUi } from '@/lib/pulsegoal/store'
import { calcTotalPoints, type ViewName } from '@/lib/pulsegoal/types'
import { useEscapeKey } from '@/lib/pulsegoal/use-escape-key'

interface NavigationDrawerProps {
  activeView: ViewName
}

export function NavigationDrawer({ activeView }: NavigationDrawerProps) {
  const { ui, closeDrawer } = useUi()
  const { state, setActiveView } = usePulseGoal()
  useEscapeKey(ui.drawerOpen, closeDrawer)

  const navigateTo = (view: ViewName) => {
    setActiveView(view)
    closeDrawer()
  }

  return (
    <>
      <aside
        aria-label="Navegação principal"
        className="surface-tactile sticky top-0 hidden h-dvh w-64 shrink-0 flex-col justify-between gap-gutter-lg border-r border-outline-variant px-gutter-md py-gutter-lg lg:flex"
      >
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center gap-3 px-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" width={36} height={36} className="size-9 rounded-md" />
            <div className="flex flex-col">
              <span className="font-title text-title-md text-on-surface">PulseGoal</span>
              <span className="font-body text-body-sm text-on-surface-variant">Seu espaço pessoal</span>
            </div>
          </div>
          <nav aria-label="Opções de navegação">
            <NavigationItems activeView={activeView} onNavigate={navigateTo} />
          </nav>
        </div>
        <PointsSummary points={calcTotalPoints(state)} />
      </aside>

      {ui.drawerOpen && (
        <>
          <div aria-hidden="true" onClick={closeDrawer} className="drawer-overlay-enter fixed inset-0 z-40 bg-surface/80 backdrop-blur-sm lg:hidden" />
          <aside
            aria-label="Menu lateral"
            className="drawer-panel-enter surface-tactile fixed top-0 left-0 z-50 flex min-h-dvh w-72 flex-col justify-between gap-gutter-lg border-r border-outline-variant p-gutter-lg lg:hidden"
          >
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icon.svg" alt="" width={28} height={28} className="size-7 rounded-sm" />
                  <span className="font-title text-title-md text-on-surface">PulseGoal</span>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Fechar menu"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-outline-variant bg-surface-container-high text-on-surface hover:border-primary"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
                </button>
              </div>
              <nav aria-label="Opções de navegação">
                <NavigationItems activeView={activeView} onNavigate={navigateTo} />
              </nav>
            </div>
            <PointsSummary points={calcTotalPoints(state)} />
          </aside>
        </>
      )}
    </>
  )
}

function NavigationItems({ activeView, onNavigate }: { activeView: ViewName; onNavigate: (view: ViewName) => void }) {
  return (
    <ul className="flex flex-col gap-1">
      {DRAWER_ITEMS.map((item) => {
        const isActive = item.view === activeView
        const disabled = isViewDisabled(item.view)
        return (
          <li key={item.view}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onNavigate(item.view)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2.5 text-left transition-colors ${
                disabled
                  ? 'cursor-not-allowed text-on-surface-variant opacity-30'
                  : isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">{item.icon}</span>
              <span className="font-body text-body-md">{item.label}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function PointsSummary({ points }: { points: number }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-outline-variant bg-surface-container-low p-gutter-md">
      <span className="font-body text-body-sm text-on-surface-variant">Pontos acumulados</span>
      <span className="font-label text-label-md tabular-nums text-primary">{points} pts</span>
    </div>
  )
}
