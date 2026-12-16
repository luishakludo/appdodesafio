import useSWR from 'swr'
import { setPlaybackVolume, playGoalTrack, stopPlayback } from './music-engine'
import type { Goal } from './types'

const PLAYER_KEY = 'pulsegoal:player'

interface PlayerState {
  playingGoalId: string | null
  volume: number
}

const DEFAULT_PLAYER: PlayerState = { playingGoalId: null, volume: 0.4 }

export function usePlayer() {
  const { data, mutate } = useSWR<PlayerState>(PLAYER_KEY, null, {
    fallbackData: DEFAULT_PLAYER,
    revalidateOnFocus: false,
  })
  const player = data ?? DEFAULT_PLAYER

  const patch = (changes: Partial<PlayerState>) => {
    void mutate((current) => ({ ...(current ?? DEFAULT_PLAYER), ...changes }), { revalidate: false })
  }

  return {
    playingGoalId: player.playingGoalId,
    volume: player.volume,
    toggleGoal: async (goal: Goal) => {
      if (player.playingGoalId === goal.id) {
        stopPlayback()
        patch({ playingGoalId: null })
        return
      }
      const started = await playGoalTrack(goal)
      patch({ playingGoalId: started ? goal.id : null })
    },
    stop: () => {
      stopPlayback()
      patch({ playingGoalId: null })
    },
    changeVolume: (volume: number) => {
      setPlaybackVolume(volume)
      patch({ volume })
    },
  }
}
