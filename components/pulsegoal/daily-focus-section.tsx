'use client'

import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import { DAILY_FOCUS_LIMIT, getLocalDateKey } from '@/lib/pulsegoal/types'

export function DailyFocusSection() {
  const { state, addDailyFocus, toggleDailyFocus, deleteDailyFocus } = usePulseGoal()
  const today = getLocalDateKey()
  const focuses = state.dailyFocuses.filter((focus) => focus.date === today)
  const [focusTitle, setFocusTitle] = useState('')

  function handleCompositionKey(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault()
  }

  async function handleAddFocus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const saved = await addDailyFocus(focusTitle)
    if (saved) setFocusTitle('')
  }

  return (
    <section aria-labelledby="daily-focus-heading" className="surface-tactile flex w-full flex-col gap-4 rounded-2xl border border-outline-variant/80 bg-surface-container-low p-4 sm:p-5">
      <header className="flex items-center">
        <h2 id="daily-focus-heading" className="font-headline text-title-lg font-bold uppercase tracking-wide text-on-surface">Foco de hoje</h2>
      </header>

      {focuses.length > 0 && (
        <ul aria-label="Prioridades de hoje" className="flex flex-col gap-2.5">
          {focuses.map((focus) => {
            const isDone = focus.done === true

            return (
              <li key={focus.id} className="flex min-h-14 items-center gap-3 rounded-xl border border-outline bg-surface-container-high p-3 transition-colors sm:p-4">
                <button
                  type="button"
                  onClick={() => void toggleDailyFocus(focus.id)}
                  aria-label={isDone ? `Reabrir foco: ${focus.title}` : `Concluir foco: ${focus.title}`}
                  aria-pressed={isDone}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span aria-hidden="true" className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 font-label text-label-md transition-colors ${isDone ? 'border-primary bg-primary text-on-primary' : 'border-primary text-transparent'}`}>
                    {isDone ? '✓' : ''}
                  </span>
                  <span className={`break-words font-headline text-title-sm font-bold uppercase leading-relaxed text-on-surface ${isDone ? 'line-through' : ''}`}>
                    {focus.title}
                  </span>
                </button>
                <button type="button" onClick={() => void deleteDailyFocus(focus.id)} aria-label={`Excluir foco: ${focus.title}`} className="min-h-10 shrink-0 rounded-lg px-2 font-label text-label-md font-semibold text-on-surface transition-colors hover:bg-surface-container-high hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  Remover
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {focuses.length < DAILY_FOCUS_LIMIT ? (
        <form onSubmit={handleAddFocus} onKeyDown={handleCompositionKey} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="daily-focus-title" className="sr-only">Adicionar prioridade para hoje</label>
          <input id="daily-focus-title" required maxLength={120} value={focusTitle} onChange={(event) => setFocusTitle(event.target.value)} placeholder="Qual é o foco de hoje?" className="min-h-12 min-w-0 flex-1 rounded-xl border border-outline bg-surface px-4 font-body text-body-md font-semibold text-on-surface placeholder:text-on-surface-variant placeholder:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
          <button type="submit" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <span aria-hidden="true" className="text-title-lg leading-none">+</span>
            Adicionar foco
          </button>
        </form>
      ) : (
        <p role="status" className="rounded-xl border border-outline bg-surface-container-high px-4 py-3 text-center font-label text-label-lg font-bold text-on-surface">
          Limite atingido.
        </p>
      )}
    </section>
  )
}
