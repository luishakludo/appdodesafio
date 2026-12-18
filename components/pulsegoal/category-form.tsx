import { type FormEvent, useState } from 'react'
import { CATEGORY_ICON_OPTIONS, DEFAULT_CATEGORY_COLOR, type TaskCategory } from '@/lib/pulsegoal/types'

interface CategoryFormProps {
  initial?: Pick<TaskCategory, 'name' | 'icon' | 'color' | 'pinned'>
  submitLabel: string
  onSubmit: (values: { name: string; icon: string; color: string; pinned: boolean }) => void
  onCancel: () => void
}

const FIELD_CLASS =
  'w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-primary'

export function CategoryForm({ initial, submitLabel, onSubmit, onCancel }: CategoryFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [icon, setIcon] = useState(initial?.icon ?? CATEGORY_ICON_OPTIONS[0])
  const [color, setColor] = useState(initial?.color ?? DEFAULT_CATEGORY_COLOR)
  const [pinned, setPinned] = useState(initial?.pinned ?? false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) return
    onSubmit({ name: trimmedName.toLocaleUpperCase('pt-BR'), icon, color, pinned })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="surface-tactile flex flex-col gap-gutter-md rounded-xl border border-outline-variant p-gutter-md"
    >
      <label className="flex flex-col gap-1">
        <span className="font-label text-label-lg text-on-surface">Nome da categoria</span>
        <input
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nome da categoria"
          className={`${FIELD_CLASS} uppercase`}
        />
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="font-label text-label-lg text-on-surface">Ícone</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_ICON_OPTIONS.map((option) => {
            const isSelected = option === icon
            return (
              <button
                key={option}
                type="button"
                onClick={() => setIcon(option)}
                aria-pressed={isSelected}
                aria-label={`Ícone ${option}`}
                className={`flex h-10 w-10 items-center justify-center rounded-md border transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isSelected
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline-variant bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {option}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="font-label text-label-lg text-on-surface">Cor da categoria</legend>
        <div className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-3">
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-outline-variant"
            style={{ color, backgroundColor: `${color}1A`, borderColor: `${color}80` }}
          >
            <span className="material-symbols-outlined text-title-md">{icon}</span>
          </span>
          <label htmlFor="category-color" className="min-w-0 flex-1 font-body text-body-sm text-on-surface">
            Escolha uma cor personalizada
          </label>
          <input
            id="category-color"
            type="color"
            value={color}
            onChange={(event) => setColor(event.target.value.toUpperCase())}
            aria-label="Escolher cor da categoria"
            className="size-11 cursor-pointer rounded-md border border-outline-variant bg-surface-container-high p-1"
          />
        </div>
        <p className="font-body text-body-sm text-on-surface-variant">{color}</p>
      </fieldset>

      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-3">
        <input
          type="checkbox"
          checked={pinned}
          onChange={(event) => setPinned(event.target.checked)}
          className="mt-0.5 size-4 rounded border-outline bg-surface-container-high text-primary focus:ring-primary"
        />
        <span className="flex flex-col gap-1">
          <span className="font-label text-label-lg text-on-surface">Fixar no topo</span>
          <span className="font-body text-body-sm text-on-surface-variant">
            A categoria aparece antes das outras e ganha destaque.
          </span>
        </span>
      </label>

      <div className="flex items-center justify-end gap-gutter-sm">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-outline-variant bg-surface-container-high px-4 py-2.5 font-label text-label-lg text-on-surface"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="rounded-md bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary hover:bg-primary-glow"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
