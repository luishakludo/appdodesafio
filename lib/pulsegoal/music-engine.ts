import { getPulseGoalMediaUrl } from '@/lib/supabase/media'
import type { Goal, SynthKey } from './types'

const SYNTH_NOTES: Record<SynthKey, number[]> = {
  foco: [220, 261.63, 329.63, 392.0],
  lofi: [196, 246.94, 293.66, 349.23],
  energia: [261.63, 329.63, 392.0, 523.25],
}

const SYNTH_INTERVAL_MS: Record<SynthKey, number> = {
  foco: 1200,
  lofi: 1200,
  energia: 750,
}

const SYNTH_WAVE: Record<SynthKey, OscillatorType> = {
  foco: 'sine',
  lofi: 'sine',
  energia: 'triangle',
}

let audioContext: AudioContext | null = null
let synthTimer: ReturnType<typeof setInterval> | null = null
let customAudio: HTMLAudioElement | null = null
let volume = 0.4

function getAudioContext(): AudioContext | null {
  if (!audioContext) {
    const AudioContextConstructor =
      window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextConstructor) return null
    audioContext = new AudioContextConstructor()
  }
  return audioContext
}

function startSynth(key: SynthKey): boolean {
  const context = getAudioContext()
  if (!context) return false
  if (context.state === 'suspended') void context.resume()

  const notes = SYNTH_NOTES[key]
  let step = 0

  const playNote = () => {
    const now = context.currentTime
    const oscillator = context.createOscillator()
    const gain = context.createGain()

    oscillator.type = SYNTH_WAVE[key]
    oscillator.frequency.setValueAtTime(notes[step % notes.length], now)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume * 0.16), now + 0.12)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35)

    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(now)
    oscillator.stop(now + 1.4)
    step += 1
  }

  playNote()
  synthTimer = setInterval(playNote, SYNTH_INTERVAL_MS[key])
  return true
}

export function stopPlayback(): void {
  if (synthTimer !== null) {
    clearInterval(synthTimer)
    synthTimer = null
  }
  if (customAudio) {
    customAudio.pause()
    customAudio = null
  }
}

export async function playGoalTrack(goal: Pick<Goal, 'musicKey' | 'customAudioUrl'>): Promise<boolean> {
  stopPlayback()

  if (goal.musicKey === 'custom' && goal.customAudioUrl) {
    try {
      const source = await getPulseGoalMediaUrl(goal.customAudioUrl)
      if (!source) return false
      const audio = new Audio(source)
      audio.loop = true
      audio.volume = volume
      customAudio = audio
      await audio.play()
      return true
    } catch {
      customAudio = null
      return false
    }
  }

  return startSynth(goal.musicKey === 'custom' ? 'foco' : goal.musicKey)
}

export function setPlaybackVolume(next: number): void {
  volume = next
  if (customAudio) customAudio.volume = next
}
