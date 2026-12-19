import { usePulseGoal } from '@/lib/pulsegoal/store'
import { getMusicLabel } from '@/lib/pulsegoal/types'
import { usePlayer } from '@/lib/pulsegoal/use-player'

export function MusicPlayerBar() {
  const { state } = usePulseGoal()
  const { playingGoalId, volume, toggleGoal, changeVolume } = usePlayer()

  const displayedGoal =
    state.goals.find((goal) => goal.id === (playingGoalId ?? state.nextGoalId)) ?? state.goals[0]
  const isPlaying = playingGoalId !== null

  if (!displayedGoal) return null

  return (
    <article className="surface-tactile flex flex-wrap items-center justify-between gap-gutter-md rounded-xl border border-outline-variant p-gutter-md">
      <div className="flex min-w-0 items-center gap-gutter-sm">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-primary-container">
          <span className="material-symbols-outlined text-headline-md text-primary" aria-hidden="true">
            music_note
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate font-title text-title-sm text-on-surface">{getMusicLabel(displayedGoal.musicKey)}</p>
          <p className="truncate font-body text-body-sm text-on-surface-variant">
            Trilha associada: {displayedGoal.name}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => toggleGoal(displayedGoal)}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-label text-label-lg text-on-primary transition-colors hover:bg-primary-glow"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {isPlaying ? 'pause' : 'play_arrow'}
          </span>
          <span>{isPlaying ? 'Pausar' : 'Tocar'}</span>
        </button>

        <label className="flex items-center gap-1.5 text-on-surface-variant">
          <span className="sr-only">Volume</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            volume_up
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(event) => changeVolume(Number(event.target.value))}
            className="w-20 cursor-pointer accent-primary"
          />
        </label>
      </div>
    </article>
  )
}
