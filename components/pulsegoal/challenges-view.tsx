'use client'

import { useState, type FormEvent } from 'react'
import { usePulseGoal } from '@/lib/pulsegoal/store'
import type { PersonalChallenge } from '@/lib/pulsegoal/types'

function formatDeadline(deadline: string) {
  return new Date(`${deadline}T12:00:00`).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function ChallengesView() {
  const { state, addChallenge, toggleChallenge, setFeaturedChallenge, deleteChallenge } = usePulseGoal()
  const [isCreating, setIsCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [commitment, setCommitment] = useState('')
  const [deadline, setDeadline] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const activeChallenges = state.challenges.filter((challenge) => !challenge.completed)
  const completedChallenges = state.challenges.filter((challenge) => challenge.completed)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanTitle = title.trim()
    const cleanCommitment = commitment.trim()
    if (!cleanTitle || !cleanCommitment || isSaving) return
    setIsSaving(true)
    const saved = await addChallenge({ title: cleanTitle, commitment: cleanCommitment, deadline: deadline || null })
    setIsSaving(false)
    if (!saved) return
    setTitle('')
    setCommitment('')
    setDeadline('')
    setIsCreating(false)
  }

  return (
    <section aria-labelledby="challenges-title" className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-md uppercase tracking-wide text-primary">Compromissos seus</p>
          <h1 id="challenges-title" className="mt-1 font-headline text-headline-lg text-on-surface">Desafios</h1>
          <p className="mt-1 max-w-2xl font-body text-body-md leading-relaxed text-on-surface-variant">
            Escolha algo que importa para você. Escreva o compromisso e leve no seu ritmo — sem pontos ou regras automáticas.
          </p>
        </div>
        {!isCreating && (
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
            Criar desafio
          </button>
        )}
      </header>

      {isCreating && (
        <form onSubmit={handleSubmit} className="surface-tactile flex flex-col gap-gutter-md rounded-2xl border border-primary/50 bg-surface-container-low p-gutter-md sm:p-gutter-lg">
          <div>
            <h2 className="font-headline text-title-md text-on-surface">Qual é o seu desafio?</h2>
            <p className="mt-1 font-body text-body-sm text-on-surface-variant">Defina algo que você realmente quer levar a sério.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="challenge-title" className="font-label text-label-md text-on-surface">Nome do desafio</label>
            <input
              id="challenge-title"
              autoFocus
              required
              maxLength={80}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex.: Correr minha primeira prova de 10 km"
              className="min-h-12 rounded-lg border border-outline-variant bg-surface px-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="challenge-commitment" className="font-label text-label-md text-on-surface">O que você vai fazer?</label>
            <textarea
              id="challenge-commitment"
              required
              maxLength={240}
              rows={3}
              value={commitment}
              onChange={(event) => setCommitment(event.target.value)}
              placeholder="Escreva seu compromisso do seu jeito. Ex.: Treinar 3 vezes por semana e completar a prova até o fim do ano."
              className="resize-y rounded-lg border border-outline-variant bg-surface px-3 py-3 font-body text-body-md leading-relaxed text-on-surface placeholder:text-on-surface-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:max-w-xs">
            <label htmlFor="challenge-deadline" className="font-label text-label-md text-on-surface">Prazo (opcional)</label>
            <input
              id="challenge-deadline"
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
              className="min-h-12 rounded-lg border border-outline-variant bg-surface px-3 font-body text-body-md text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setIsCreating(false)} className="min-h-11 rounded-lg px-4 font-label text-label-lg text-on-surface-variant hover:bg-surface-container-high">
              Cancelar
            </button>
            <button type="submit" disabled={!title.trim() || !commitment.trim() || isSaving} className="min-h-11 rounded-lg bg-primary px-5 font-label text-label-lg text-on-primary hover:bg-primary-glow disabled:cursor-not-allowed disabled:opacity-50">
              {isSaving ? 'Salvando…' : 'Salvar desafio'}
            </button>
          </div>
        </form>
      )}

      {state.challenges.length === 0 && !isCreating ? (
        <div className="surface-tactile flex flex-col items-center gap-gutter-sm rounded-2xl border border-dashed border-primary/50 px-gutter-lg py-gutter-xl text-center">
          <span className="material-symbols-outlined text-headline-lg text-primary" aria-hidden="true">flag</span>
          <h2 className="font-headline text-title-md text-on-surface">Seu próximo desafio começa com uma decisão.</h2>
          <p className="max-w-lg font-body text-body-md leading-relaxed text-on-surface-variant">
            Pode ser grande ou pequeno. O importante é ser algo que faça sentido para você.
          </p>
          <button type="button" onClick={() => setIsCreating(true)} className="mt-2 min-h-11 rounded-lg bg-primary px-5 font-label text-label-lg text-on-primary hover:bg-primary-glow">
            Escolher meu desafio
          </button>
        </div>
      ) : (
        <>
          {activeChallenges.length > 0 && (
            <section aria-labelledby="active-challenges-title" className="flex flex-col gap-gutter-sm">
              <h2 id="active-challenges-title" className="font-headline text-title-md text-on-surface">Em andamento</h2>
              <ul className="flex flex-col gap-gutter-sm">
                {activeChallenges.map((challenge) => (
                  <li key={challenge.id}>
                    <ChallengeCard
                      challenge={challenge}
                      isFeatured={challenge.id === state.featuredChallengeId}
                      confirmDelete={confirmDeleteId === challenge.id}
                      onToggle={() => toggleChallenge(challenge.id)}
                      onFeature={() => setFeaturedChallenge(challenge.id)}
                      onDelete={() => deleteChallenge(challenge.id)}
                      onConfirmDelete={() => setConfirmDeleteId(challenge.id)}
                      onCancelDelete={() => setConfirmDeleteId(null)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {completedChallenges.length > 0 && (
            <section aria-labelledby="completed-challenges-title" className="flex flex-col gap-gutter-sm">
              <h2 id="completed-challenges-title" className="font-headline text-title-md text-on-surface-variant">Concluídos</h2>
              <ul className="flex flex-col gap-gutter-sm">
                {completedChallenges.map((challenge) => (
                  <li key={challenge.id}>
                    <ChallengeCard
                      challenge={challenge}
                      isFeatured={false}
                      confirmDelete={confirmDeleteId === challenge.id}
                      onToggle={() => toggleChallenge(challenge.id)}
                      onFeature={() => setFeaturedChallenge(challenge.id)}
                      onDelete={() => deleteChallenge(challenge.id)}
                      onConfirmDelete={() => setConfirmDeleteId(challenge.id)}
                      onCancelDelete={() => setConfirmDeleteId(null)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </section>
  )
}

interface ChallengeCardProps {
  challenge: PersonalChallenge
  isFeatured: boolean
  confirmDelete: boolean
  onToggle: () => void
  onFeature: () => void
  onDelete: () => void
  onConfirmDelete: () => void
  onCancelDelete: () => void
}

function ChallengeCard({
  challenge,
  isFeatured,
  confirmDelete,
  onToggle,
  onFeature,
  onDelete,
  onConfirmDelete,
  onCancelDelete,
}: ChallengeCardProps) {
  return (
    <article className={`surface-tactile flex flex-col gap-gutter-md rounded-2xl border p-gutter-md sm:flex-row sm:items-start sm:justify-between ${isFeatured ? 'border-primary/60 bg-primary-container/70' : 'border-outline-variant bg-surface-container-low'} ${challenge.completed ? 'opacity-75' : ''}`}>
      <div className="flex min-w-0 items-start gap-gutter-sm">
        <span className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${challenge.completed ? 'bg-success/15 text-success' : 'bg-primary/10 text-primary'}`}>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">{challenge.completed ? 'check_circle' : 'flag'}</span>
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`font-headline text-title-md ${challenge.completed ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>{challenge.title}</h3>
            {isFeatured && <span className="rounded-full border border-primary/40 bg-primary/10 px-2 py-1 font-label text-label-sm text-primary">Em destaque na Home</span>}
          </div>
          <p className="mt-1 whitespace-pre-wrap text-pretty font-body text-body-md leading-relaxed text-on-surface-variant">{challenge.commitment}</p>
          {challenge.deadline && <p className="mt-2 inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant"><span className="material-symbols-outlined text-title-sm" aria-hidden="true">event</span>Prazo: {formatDeadline(challenge.deadline)}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-gutter-sm sm:shrink-0">
        {!challenge.completed && !isFeatured && <button type="button" onClick={onFeature} className="min-h-10 rounded-lg border border-primary/40 px-3 font-label text-label-md text-primary hover:bg-primary/10">Destacar na Home</button>}
        <button type="button" onClick={onToggle} aria-pressed={challenge.completed} className={`min-h-10 rounded-lg px-3 font-label text-label-md ${challenge.completed ? 'border border-outline-variant text-on-surface-variant hover:bg-surface-container-high' : 'bg-primary px-4 text-on-primary hover:bg-primary-glow'}`}>
          {challenge.completed ? 'Reabrir desafio' : 'Marcar como cumprido'}
        </button>
        {confirmDelete ? (
          <>
            <button type="button" onClick={onDelete} className="min-h-10 rounded-lg border border-error/50 px-3 font-label text-label-md text-error hover:bg-error/10">Excluir mesmo</button>
            <button type="button" onClick={onCancelDelete} className="min-h-10 rounded-lg px-3 font-label text-label-md text-on-surface-variant hover:bg-surface-container-high">Cancelar</button>
          </>
        ) : (
          <button type="button" onClick={onConfirmDelete} aria-label={`Excluir desafio ${challenge.title}`} className="inline-flex size-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-error/10 hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
          </button>
        )}
      </div>
    </article>
  )
}
