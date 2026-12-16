'use client'

import { supabase } from './client'
import { SUPABASE_MEDIA_BUCKET, SUPABASE_MEDIA_PREFIX } from './config'

const MAX_MEDIA_BYTES = 10 * 1024 * 1024
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const AUDIO_TYPES = new Set([
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
])

export async function uploadPulseGoalMedia(
  file: File,
  userId: string,
  kind: 'images' | 'audio',
): Promise<string> {
  const allowedTypes = kind === 'images' ? IMAGE_TYPES : AUDIO_TYPES
  if (!allowedTypes.has(file.type)) {
    throw new Error(kind === 'images' ? 'Use JPG, PNG ou WebP.' : 'Use um formato de áudio compatível.')
  }
  if (file.size > MAX_MEDIA_BYTES) throw new Error('Cada arquivo deve ter no máximo 10 MB.')

  const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin'
  const path = `${userId}/${kind}/${crypto.randomUUID()}.${extension}`
  const { data, error } = await supabase.storage.from(SUPABASE_MEDIA_BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  })

  if (error) throw new Error('Não foi possível enviar o arquivo ao Supabase.')
  return `${SUPABASE_MEDIA_PREFIX}${data.path}`
}

export async function getPulseGoalMediaUrl(reference: string | null): Promise<string | null> {
  if (!reference) return null
  if (!reference.startsWith(SUPABASE_MEDIA_PREFIX)) return reference

  const path = reference.slice(SUPABASE_MEDIA_PREFIX.length)
  const { data, error } = await supabase.storage.from(SUPABASE_MEDIA_BUCKET).createSignedUrl(path, 3600)
  if (error) throw new Error('Não foi possível carregar este arquivo privado.')
  return data.signedUrl
}
