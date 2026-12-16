import { type ChangeEvent, type FormEvent, useEffect, useState } from 'react'
import { ModalShell } from '@/components/pulsegoal/modal-shell'
import { usePulseGoal, useUi } from '@/lib/pulsegoal/store'
import { usePulseGoalUser } from '@/lib/pulsegoal/user-context'
import { uploadPulseGoalMedia } from '@/lib/supabase/media'
import { usePulseGoalMediaUrl } from '@/lib/supabase/use-media-url'
import { DEFAULT_GOAL_IMAGE, MUSIC_OPTIONS, type MusicKey } from '@/lib/pulsegoal/types'

const FIELD_CLASS =
  'w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-primary'
const LABEL_TEXT_CLASS = 'font-label text-label-lg text-on-surface'
const SECONDARY_BUTTON_CLASS =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-high px-3 py-2 font-label text-label-lg text-on-surface hover:border-primary'

export function GoalFormModal() {
  const { ui, closeGoalModal } = useUi()

  if (!ui.goalModal) return null

  return (
    <GoalForm
      key={ui.goalModal.goalId ?? 'new-goal'}
      goalId={ui.goalModal.goalId}
      onClose={closeGoalModal}
    />
  )
}

interface GoalFormProps {
  goalId: string | null
  onClose: () => void
}

function GoalForm({ goalId, onClose }: GoalFormProps) {
  const { state, saveGoal } = usePulseGoal()
  const { userId } = usePulseGoalUser()
  const editingGoal = goalId ? state.goals.find((goal) => goal.id === goalId) : undefined

  const [name, setName] = useState(editingGoal?.name ?? '')
  const [targetValue, setTargetValue] = useState(editingGoal ? String(editingGoal.targetValue) : '')
  const [progress, setProgress] = useState(editingGoal ? String(editingGoal.progress) : '0')
  const [image, setImage] = useState(editingGoal?.image ?? DEFAULT_GOAL_IMAGE)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [musicKey, setMusicKey] = useState<MusicKey>(editingGoal?.musicKey ?? 'foco')
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(editingGoal?.customAudioUrl ?? null)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [customAudioName, setCustomAudioName] = useState(
    editingGoal?.customAudioUrl ? 'Arquivo atual' : 'Nenhum arquivo selecionado',
  )
  const [setAsNext, setSetAsNext] = useState(editingGoal ? editingGoal.id === state.nextGoalId : true)
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const savedImageUrl = usePulseGoalMediaUrl(image)

  useEffect(() => {
    if (!imagePreview) return
    return () => URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleAudioChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setAudioFile(file)
    setCustomAudioName(file.name)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    const target = Number(targetValue)
    if (!trimmedName || !Number.isFinite(target) || target <= 0) return

    setIsSaving(true)
    setFormError(null)

    try {
      const [savedImage, savedAudio] = await Promise.all([
        imageFile ? uploadPulseGoalMedia(imageFile, userId, 'images') : Promise.resolve(image),
        audioFile ? uploadPulseGoalMedia(audioFile, userId, 'audio') : Promise.resolve(customAudioUrl),
      ])
      const saved = await saveGoal({
        id: goalId,
        name: trimmedName,
        targetValue: target,
        progress: Number(progress),
        image: savedImage,
        musicKey,
        customAudioUrl: savedAudio,
        setAsNext,
      })
      if (saved) onClose()
      else setFormError('Não foi possível salvar o objetivo. Confira o SQL e as políticas RLS.')
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Não foi possível enviar os arquivos.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <ModalShell titleId="goal-modal-title" onClose={onClose}>
      <div className="flex items-center justify-between">
        <h2 id="goal-modal-title" className="font-headline text-headline-md text-on-surface">
          {editingGoal ? 'Editar Objetivo' : 'Novo Objetivo'}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="flex h-9 w-9 items-center justify-center rounded-md border border-outline-variant bg-surface-container-high text-on-surface hover:border-primary"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <img
            src={imagePreview ?? savedImageUrl ?? DEFAULT_GOAL_IMAGE}
            alt="Prévia do objetivo"
            className="h-20 w-20 shrink-0 rounded-md border border-outline-variant object-cover"
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="goal-photo-input" className={SECONDARY_BUTTON_CLASS}>
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                upload
              </span>
              <span>Enviar foto</span>
            </label>
            <input
              id="goal-photo-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="sr-only"
            />
            <span className="font-body text-label-sm text-on-surface-variant">JPG, PNG ou WebP</span>
          </div>
        </div>

        <label className="flex flex-col gap-1">
          <span className={LABEL_TEXT_CLASS}>Nome do objetivo</span>
          <input
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nome do objetivo"
            className={FIELD_CLASS}
          />
        </label>

        <div className="grid grid-cols-2 gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className={LABEL_TEXT_CLASS}>Valor total (R$)</span>
            <input
              type="number"
              min={1}
              step="0.01"
              required
              value={targetValue}
              onChange={(event) => setTargetValue(event.target.value)}
              placeholder="0.00"
              className={`${FIELD_CLASS} tabular-nums`}
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className={LABEL_TEXT_CLASS}>Progresso (%)</span>
            <input
              type="number"
              min={0}
              max={100}
              required
              value={progress}
              onChange={(event) => setProgress(event.target.value)}
              placeholder="0"
              className={`${FIELD_CLASS} tabular-nums`}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className={LABEL_TEXT_CLASS}>Música associada</span>
          <select
            value={musicKey}
            onChange={(event) => setMusicKey(event.target.value as MusicKey)}
            className={FIELD_CLASS}
          >
            {MUSIC_OPTIONS.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {musicKey === 'custom' && (
          <div className="flex flex-col gap-1">
            <label htmlFor="goal-audio-input" className={`${SECONDARY_BUTTON_CLASS} w-fit`}>
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                audio_file
              </span>
              <span>Selecionar arquivo de áudio</span>
            </label>
            <input
              id="goal-audio-input"
              type="file"
              accept="audio/mpeg,audio/wav,audio/x-wav,audio/ogg,audio/webm,audio/mp4"
              onChange={handleAudioChange}
              className="sr-only"
            />
            <span className="font-body text-label-sm text-on-surface-variant">{customAudioName}</span>
          </div>
        )}

        <label className="flex cursor-pointer items-center gap-2 pt-1">
          <input
            type="checkbox"
            checked={setAsNext}
            onChange={(event) => setSetAsNext(event.target.checked)}
            className="rounded border-outline bg-surface-container-low text-primary focus:ring-primary"
          />
          <span className="font-body text-body-sm text-on-surface">
            Definir como &quot;Próxima meta&quot; no Dashboard
          </span>
        </label>

        {formError && <p role="alert" className="font-body text-body-sm text-error">{formError}</p>}

        <div className="flex items-center justify-end gap-gutter-sm pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-outline-variant bg-surface-container-high px-4 py-2.5 font-label text-label-lg text-on-surface"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-glow disabled:cursor-wait disabled:opacity-60"
          >
            {isSaving ? 'Salvando…' : 'Salvar objetivo'}
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
