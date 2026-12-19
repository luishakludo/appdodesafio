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
  const { ready, installed, canPrompt, ios, iosSafari, android, windows, install } = usePwaInstall()
  const [showHelp, setShowHelp] = useState(false)
  const [installing, setInstalling] = useState(false)
  const [platform, setPlatform] = useState<'android' | 'windows'>('android')
  const matchesPlatform = platform === 'android' ? android : windows

  if (!ready || installed) return null

  async function handleInstall() {
    if (ios || !canPrompt || !matchesPlatform) {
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

  const platformName = platform === 'android' ? 'Android' : 'PC com Windows'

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
              Escolha onde instalar
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant text-pretty">
              Instale no Android ou use o PulseGoal como aplicativo no seu PC Windows.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm" role="group" aria-label="Plataforma para instalação">
          <button
            type="button"
            aria-pressed={platform === 'android'}
            onClick={() => {
              setPlatform('android')
              setShowHelp(false)
            }}
            className={`flex h-11 items-center justify-center gap-2 rounded-md border px-3 font-title text-label-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              platform === 'android'
                ? 'border-primary bg-primary-container text-primary'
                : 'border-outline-variant text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">phone_android</span>
            Android
          </button>
          <button
            type="button"
            aria-pressed={platform === 'windows'}
            onClick={() => {
              setPlatform('windows')
              setShowHelp(false)
            }}
            className={`flex h-11 items-center justify-center gap-2 rounded-md border px-3 font-title text-label-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              platform === 'windows'
                ? 'border-primary bg-primary-container text-primary'
                : 'border-outline-variant text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">desktop_windows</span>
            PC Windows
          </button>
        </div>

        <button
          type="button"
          onClick={handleInstall}
          disabled={installing}
          aria-expanded={ios || !canPrompt || !matchesPlatform ? showHelp : undefined}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-5 font-title text-label-lg text-on-primary transition-colors hover:bg-primary-glow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            download
          </span>
          {canPrompt && matchesPlatform ? `Instalar no ${platformName}` : `Como instalar no ${platformName}`}
        </button>

        {showHelp &&
          (ios && platform === 'android' ? (
            <IosInstructions safari={iosSafari} />
          ) : (
            <div className="flex flex-col gap-2 rounded-md border border-outline-variant bg-surface-container-high p-gutter-md font-body text-body-sm text-on-surface-variant">
              {platform === 'android' ? (
                <p>
                  No Android, abra esta página no Chrome. Toque no menu <strong className="font-title text-on-surface">⋮</strong> e escolha{' '}
                  <strong className="font-title text-on-surface">Instalar aplicativo</strong> ou{' '}
                  <strong className="font-title text-on-surface">Adicionar à tela inicial</strong>.
                </p>
              ) : (
                <>
                  <p>
                    No Windows, abra esta página no Microsoft Edge ou no Google Chrome. No Edge, escolha{' '}
                    <strong className="font-title text-on-surface">Aplicativos → Instalar este site como um aplicativo</strong>. No Chrome, use o menu e selecione{' '}
                    <strong className="font-title text-on-surface">Instalar PulseGoal</strong>.
                  </p>
                  <p>Isso instala o PulseGoal como app web; não há um instalador .exe separado.</p>
                </>
              )}
            </div>
          ))}
      </article>
    </section>
  )
}
