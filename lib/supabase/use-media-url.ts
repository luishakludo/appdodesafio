'use client'

import useSWR from 'swr'
import { SUPABASE_MEDIA_PREFIX } from './config'
import { getPulseGoalMediaUrl } from './media'

export function usePulseGoalMediaUrl(reference: string | null) {
  const isPrivateMedia = Boolean(reference?.startsWith(SUPABASE_MEDIA_PREFIX))
  const { data } = useSWR(
    isPrivateMedia ? `pulsegoal:media:${reference}` : null,
    () => getPulseGoalMediaUrl(reference),
    { refreshInterval: 50 * 60 * 1000 },
  )

  return isPrivateMedia ? data ?? null : reference
}
