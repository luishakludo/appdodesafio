import { DOCK_ITEMS, isViewDisabled } from '@/lib/pulsegoal/navigation'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import type { ViewName } from '@/lib/pulsegoal/types'

interface NavigationDockProps {
  activeView: ViewName
}

export function NavigationDock({ activeView }: NavigationDockProps) {
  const { setActiveView } = usePulseGoal()

  return (
    <nav
      aria-label="Navegação inferior"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-gutter-md lg:hidden"
    >
      <div className="surface-dock-tactile pointer-events-auto grid w-full max-w-lg grid-cols-5 gap-1 rounded-xl border border-outline-variant p-2">
        {DOCK_ITEMS.map((item) => {
          const isActive = item.view === activeView
          const disabled = isViewDisabled(item.view)
          return (
            <button
              key={item.view}
              type="button"
              aria-label={disabled ? `${item.label} (indisponível)` : item.label}
              title={disabled ? `${item.label} (indisponível)` : item.label}
              aria-current={isActive ? 'page' : undefined}
              disabled={disabled}
              onClick={() => setActiveView(item.view)}
              className={`flex h-12 items-center justify-center rounded-md transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                disabled
                  ? 'cursor-not-allowed text-on-surface-variant opacity-30'
                  : isActive
                    ? 'nav-pill-active text-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-headline-lg"
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                {item.icon}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
