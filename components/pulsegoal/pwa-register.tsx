'use client'

import { useEffect } from 'react'
import { initPwaInstall } from '@/lib/pulsegoal/pwa-install'

export function PwaRegister() {
  useEffect(() => {
    // Captura o beforeinstallprompt cedo, antes de o usuário abrir a aba Conta.
    initPwaInstall()

    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {})
  }, [])

  return null
}
