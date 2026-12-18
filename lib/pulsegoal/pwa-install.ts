'use client'

import { useSyncExternalStore } from 'react'

type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type NavigatorWithPwa = Navigator & {
  standalone?: boolean
  getInstalledRelatedApps?: () => Promise<unknown[]>
}

export type PwaInstallState = {
  ready: boolean
  installed: boolean
  canPrompt: boolean
  ios: boolean
  iosSafari: boolean
  android: boolean
  windows: boolean
}

const SERVER_STATE: PwaInstallState = {
  ready: false,
  installed: false,
  canPrompt: false,
  ios: false,
  iosSafari: false,
  android: false,
  windows: false,
}

let state: PwaInstallState = SERVER_STATE
let deferredPrompt: BeforeInstallPromptEvent | null = null
let initialized = false
const listeners = new Set<() => void>()

function emit(next: Partial<PwaInstallState>) {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener())
}

function detectStandalone() {
  const nav = navigator as NavigatorWithPwa
  return window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
}

function detectPlatform() {
  const ua = navigator.userAgent
  const isIpadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  const ios = /iPad|iPhone|iPod/.test(ua) || isIpadOs
  const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua)
  return {
    ios,
    iosSafari: ios && !otherBrowser,
    android: /Android/.test(ua),
    windows: /Windows NT/.test(ua),
  }
}

export function initPwaInstall() {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  const { ios, iosSafari, android, windows } = detectPlatform()
  emit({ ready: true, installed: detectStandalone(), ios, iosSafari, android, windows })

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as BeforeInstallPromptEvent
    emit({ canPrompt: true })
  })

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    emit({ installed: true, canPrompt: false })
  })

  const standaloneQuery = window.matchMedia('(display-mode: standalone)')
  standaloneQuery.addEventListener('change', () => {
    emit({ installed: detectStandalone() })
  })

  // Chromium: detecta o app já instalado mesmo quando aberto em uma aba normal do navegador.
  const nav = navigator as NavigatorWithPwa
  nav
    .getInstalledRelatedApps?.()
    .then((apps) => {
      if (apps.length > 0) emit({ installed: true, canPrompt: false })
    })
    .catch(() => {})
}

function subscribe(listener: () => void) {
  initPwaInstall()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function usePwaInstall() {
  const current = useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  )

  async function install(): Promise<InstallOutcome> {
    if (!deferredPrompt) return 'unavailable'
    const promptEvent = deferredPrompt
    // O evento só pode ser usado uma vez.
    deferredPrompt = null
    emit({ canPrompt: false })
    await promptEvent.prompt()
    const { outcome } = await promptEvent.userChoice
    if (outcome === 'accepted') emit({ installed: true })
    return outcome
  }

  return { ...current, install }
}
