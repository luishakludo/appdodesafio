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

  if (!ui.drawerOpen) return null

  const navigateTo = (view: ViewName) => {
    setActiveView(view)
    closeDrawer()
  }

  return (
    <>
      <div aria-hidden="true" onClick={closeDrawer} className="drawer-overlay-enter fixed inset-0 z-40 bg-surface/80 backdrop-blur-sm" />

      <aside
        aria-label="Menu lateral"
        className="drawer-panel-enter surface-tactile fixed top-0 left-0 z-50 flex min-h-dvh w-72 flex-col justify-between gap-gutter-lg border-r border-outline-variant p-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/icon.svg" alt="" width={28} height={28} className="h-7 w-7 rounded-sm" />
              <span className="font-title text-title-md text-on-surface">PulseGoal</span>
            </div>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Fechar menu"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-outline-variant bg-surface-container-high text-on-surface hover:border-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <nav aria-label="Opções de navegação">
            <ul className="flex flex-col gap-1">
              {DRAWER_ITEMS.map((item) => {
                const isActive = item.view === activeView
                const disabled = isViewDisabled(item.view)
                return (
                  <li key={item.view}>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => navigateTo(item.view)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-md px-4 py-3 transition-colors ${
                        disabled
                          ? 'cursor-not-allowed text-on-surface-variant opacity-30'
                          : `hover:bg-surface-container-high ${isActive ? 'text-primary' : 'text-on-surface'}`
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="font-body text-body-md">{item.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface-container-low p-gutter-md">
          <span className="font-body text-body-sm text-on-surface-variant">Pontos acumulados</span>
          <span className="font-label text-label-md tabular-nums text-primary">{calcTotalPoints(state)} pts</span>
        </div>
      </aside>
    </>
  )
}
