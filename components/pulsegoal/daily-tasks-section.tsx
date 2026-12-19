'use client'

import { useState, type FormEvent } from 'react'
import { usePulseGoal } from '@/lib/pulsegoal/store'

type DailyTasksSectionProps = {
  mode: 'manage' | 'home'
}

function getLocalDateKey() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function DailyTasksSection({ mode }: DailyTasksSectionProps) {
  const { state, addDailyTask, toggleDailyTask, deleteDailyTask, setActiveView } = usePulseGoal()
  const [title, setTitle] = useState('')
  const today = getLocalDateKey()
  const completedCount = state.dailyTasks.filter((task) => task.completedOn === today).length
  const isManaging = mode === 'manage'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim()) return
    void addDailyTask(title)
    setTitle('')
  }

  return (
    <section
      aria-labelledby={`${mode}-daily-tasks-heading`}
      className="w-full rounded-2xl border-2 border-primary/30 bg-surface-container-low p-gutter-md shadow-lg"
    >
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">event_repeat</span>
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 id={`${mode}-daily-tasks-heading`} className="font-headline text-title-md text-on-surface">
              Obrigações diárias
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {state.dailyTasks.length > 0
                ? `${completedCount} de ${state.dailyTasks.length} feitas hoje · recomeçam amanhã`
                : 'Hábitos que voltam todos os dias'}
            </p>
          </div>
        </div>
        {!isManaging && state.dailyTasks.length > 0 && (
          <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-label text-label-md text-primary">
            {completedCount}/{state.dailyTasks.length} hoje
          </span>
        )}
      </header>

      {state.dailyTasks.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-2">
          {state.dailyTasks.map((task) => {
            const isDoneToday = task.completedOn === today
            return (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-primary/15 bg-surface-container-lowest/60 px-3 py-3"
              >
                <button
                  type="button"
                  onClick={() => void toggleDailyTask(task.id, today)}
                  aria-label={`${isDoneToday ? 'Desmarcar' : 'Marcar'} ${task.title} como feita hoje`}
                  aria-pressed={isDoneToday}
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      isDoneToday ? 'border-primary bg-primary text-on-primary' : 'border-outline text-transparent'
                    }`}
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-label-md">check</span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className={`truncate font-body text-body-md ${isDoneToday ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>
                      {task.title}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {isDoneToday ? 'Concluída hoje' : 'Pendente hoje'}
                    </span>
                  </span>
                </button>
                {isManaging && (
                  <button
                    type="button"
                    onClick={() => void deleteDailyTask(task.id)}
                    aria-label={`Excluir obrigação diária ${task.title}`}
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-error/10 hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-primary/30 px-4 py-5 text-center font-body text-body-md text-on-surface-variant">
          {isManaging ? 'Adicione aqui o que você precisa cumprir todos os dias.' : 'Nenhuma obrigação diária cadastrada.'}
        </p>
      )}

      {isManaging ? (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label htmlFor="new-daily-task" className="sr-only">Nome da obrigação diária</label>
          <input
            id="new-daily-task"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            placeholder="Ex.: ler por 20 minutos"
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface px-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-glow disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
            Adicionar obrigação
          </button>
        </form>
      ) : state.dailyTasks.length === 0 ? (
        <button
          type="button"
          onClick={() => void setActiveView('tarefas')}
          className="mt-3 min-h-10 rounded-lg px-3 font-label text-label-lg text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Configurar na aba Tarefas
        </button>
      ) : null}
    </section>
  )
}
