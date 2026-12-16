import type { ReactNode } from 'react'
import { useEscapeKey } from '@/lib/pulsegoal/use-escape-key'

interface ModalShellProps {
  titleId: string
  onClose: () => void
  children: ReactNode
}

export function ModalShell({ titleId, onClose, children }: ModalShellProps) {
  useEscapeKey(true, onClose)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface/80 p-gutter-md backdrop-blur-sm">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="surface-tactile relative flex max-h-[90vh] w-full max-w-md flex-col gap-gutter-md overflow-y-auto rounded-xl border border-outline-variant p-gutter-lg"
      >
        {children}
      </div>
    </div>
  )
}
