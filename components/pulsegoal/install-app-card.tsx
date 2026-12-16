'use client'

import { useState } from 'react'
import { usePwaInstall } from '@/lib/pulsegoal/pwa-install'

function IosInstructions({ safari }: { safari: boolean }) {
  return (
    <div className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface-container-high p-gutter-md">
      {!safari && (
        <p className="font-body text-body-sm text-primary">
          Abra esta página no Safari para instalar o aplicativo no iPhone.
        </p>
      )}
      <ol className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-surface">
        <li className="flex items-center gap-gutter-sm">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-container font-title text-label-md text-primary">
            1
          </span>
          <span className="flex flex-wrap items-center gap-1">
            Toque em Compartilhar
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              ios_share
            </span>
            na barra do Safari.
          </span>
        </li>
        <li className="flex items-center gap-gutter-sm">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-container font-title text-label-md text-primary">
            2
          </span>
          <span>
            Escolha <strong className="font-title text-on-surface">Adicionar à Tela de Início</strong>.
          </span>
        </li>
        <li className="flex items-center gap-gutter-sm">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-container font-title text-label-md text-primary">
            3
          </span>
          <span>
            Confirme em <strong className="font-title text-on-surface">Adicionar</strong>.
          </span>
        </li>
      </ol>
    </div>
  )
}

export function InstallAppCard() {
  const { ready, installed, canPrompt, ios, iosSafari, install } = usePwaInstall()
  const [showHelp, setShowHelp] = useState(false)
  const [installing, setInstalling] = useState(false)

  if (!ready || installed) return null

  async function handleInstall() {
    if (ios || !canPrompt) {
      setShowHelp((value) => !value)
      return
    }
    setInstalling(true)
    try {
      await install()
    } finally {
      setInstalling(false)
    }
  }

  return (
    <section aria-labelledby="install-title" className="flex flex-col gap-gutter-md">
      <h2 id="install-title" className="font-title text-title-md text-on-surface">
        Instale nosso aplicativo
      </h2>

      <article className="surface-tactile flex flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-lg">
        <div className="flex items-center gap-gutter-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icon.svg"
            alt="Ícone do aplicativo PulseGoal"
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-lg border border-outline-variant"
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-title text-title-md text-on-surface text-balance">
              Tenha nosso app no seu celular
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              Acesse sua plataforma com mais praticidade, direto da tela inicial.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleInstall}
          disabled={installing}
          aria-expanded={ios || !canPrompt ? showHelp : undefined}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 font-title text-label-lg text-on-primary transition-colors hover:bg-primary-glow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            download
          </span>
          Instalar aplicativo
        </button>

        {showHelp &&
          (ios ? (
            <IosInstructions safari={iosSafari} />
          ) : (
            <p className="rounded-md border border-outline-variant bg-surface-container-high p-gutter-md font-body text-body-sm text-on-surface-variant">
              Abra o menu do navegador e toque em{' '}
              <strong className="font-title text-on-surface">Instalar aplicativo</strong> ou{' '}
              <strong className="font-title text-on-surface">Adicionar à tela inicial</strong>. Se a opção não
              aparecer, abra esta página no Chrome (Android) ou no Safari (iPhone).
            </p>
          ))}
      </article>
    </section>
  )
}
