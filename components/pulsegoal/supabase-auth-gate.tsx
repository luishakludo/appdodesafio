'use client'

import { useEffect, type ReactNode } from 'react'
import useSWR from 'swr'
import { PulseGoalUserProvider } from '@/lib/pulsegoal/user-context'
import { supabase } from '@/lib/supabase/client'

const SESSION_KEY = 'pulsegoal:supabase-session'

async function loadSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  if (data.session) return data.session

  const { data: anonymousData, error: anonymousError } = await supabase.auth.signInAnonymously()
  if (anonymousError) throw anonymousError
  if (!anonymousData.session) throw new Error('A sessão anônima não foi criada.')

  return anonymousData.session
}

export function SupabaseAuthGate({ children }: { children: ReactNode }) {
  const { data: session, error, isLoading, mutate } = useSWR(SESSION_KEY, loadSession, {
    revalidateOnFocus: true,
  })

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void mutate(nextSession ?? undefined, { revalidate: false })
    })

    return () => subscription.unsubscribe()
  }, [mutate])

  const anonymousProviderDisabled =
    error instanceof Error && error.message === 'Anonymous sign-ins are disabled'

  if (isLoading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface px-gutter-md">
        <p role="status" className="font-body text-body-md text-on-surface-variant">
          Verificando sua sessão…
        </p>
      </main>
    )
  }

  if (!session || error) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-surface px-gutter-md py-gutter-xl">
        <section className="surface-tactile flex w-full max-w-md flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-lg">
          <h1 className="font-headline text-headline-md text-on-surface">Não foi possível abrir o painel</h1>
          <p role="alert" className="font-body text-body-md leading-relaxed text-on-surface-variant">
            {anonymousProviderDisabled
              ? 'Ative o login anônimo no projeto Supabase para criar uma sessão automática sem e-mail ou senha.'
              : 'O acesso automático ao Supabase falhou. Tente novamente para carregar seus dados.'}
          </p>
          <button
            type="button"
            onClick={() => void mutate()}
            className="rounded-md bg-primary px-4 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-glow"
          >
            Tentar novamente
          </button>
        </section>
      </main>
    )
  }

  return (
    <PulseGoalUserProvider userId={session.user.id}>
      {children}
    </PulseGoalUserProvider>
  )
}
