'use client'

import useSWR from 'swr'
import { supabase } from '@/lib/supabase/client'
import { START_VIEW, isViewDisabled } from './navigation'
import { usePulseGoalContext } from './user-context'
import {
  CHALLENGE_TARGET,
  clampPercent,
  countDoneTasks,
  createEmptyState,
  type Goal,
  type MusicKey,
  type PulseGoalState,
  type Task,
  type TaskCategory,
  type ViewName,
} from './types'

const STATE_KEY = 'pulsegoal:state'
const STATE_TABLE = 'pulsegoal_shared_state'
const STATE_ROW_ID = 'main'
const UI_KEY = 'pulsegoal:ui'
const VIEW_NAMES: ViewName[] = ['inicio', 'tarefas', 'desafios', 'estatisticas', 'perfil', 'objetivos']
const MUSIC_KEYS: MusicKey[] = ['foco', 'lofi', 'energia', 'custom']

export interface GoalDraft {
  id: string | null
  name: string
  targetValue: number
  progress: number
  image: string
  musicKey: MusicKey
  customAudioUrl: string | null
  setAsNext: boolean
}

export interface TaskDraft {
  title: string
  points: number
  categoryId: string
}

export interface CategoryDraft {
  name: string
  icon: string
}

export interface UiState {
  drawerOpen: boolean
  goalModal: { goalId: string | null } | null
  openCategoryId: string | null
}

const DEFAULT_UI: UiState = { drawerOpen: false, goalModal: null, openCategoryId: null }

function createId(prefix: string): string {
  return `${prefix}${crypto.randomUUID()}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isGoal(value: unknown): value is Goal {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.targetValue === 'number' &&
    Number.isFinite(value.targetValue) &&
    typeof value.progress === 'number' &&
    Number.isFinite(value.progress) &&
    typeof value.image === 'string' &&
    typeof value.musicKey === 'string' &&
    MUSIC_KEYS.includes(value.musicKey as MusicKey) &&
    (value.customAudioUrl === null || typeof value.customAudioUrl === 'string')
  )
}

function isCategory(value: unknown): value is TaskCategory {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.icon === 'string' &&
    (value.archived === undefined || typeof value.archived === 'boolean')
  )
}

function isTask(value: unknown): value is Task {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.points === 'number' &&
    Number.isFinite(value.points) &&
    typeof value.done === 'boolean' &&
    typeof value.categoryId === 'string'
  )
}

function isPulseGoalState(value: unknown): value is PulseGoalState {
  return (
    isRecord(value) &&
    typeof value.activeView === 'string' &&
    VIEW_NAMES.includes(value.activeView as ViewName) &&
    typeof value.bonusClaimed === 'boolean' &&
    typeof value.nextGoalId === 'string' &&
    Array.isArray(value.goals) &&
    value.goals.every(isGoal) &&
    Array.isArray(value.categories) &&
    value.categories.every(isCategory) &&
    Array.isArray(value.tasks) &&
    value.tasks.every(isTask)
  )
}

let currentView: ViewName = START_VIEW
let hasLoadedOnce = false

async function loadPulseGoalState(): Promise<PulseGoalState> {
  const { data, error } = await supabase
    .from(STATE_TABLE)
    .select('state')
    .eq('id', STATE_ROW_ID)
    .maybeSingle()

  if (error) throw error
  if (!data) return createEmptyState()
  if (!isPulseGoalState(data.state)) throw new Error('Os dados do painel possuem um formato inválido.')
  // Ao abrir o app, sempre começa na aba de tarefas; recargas posteriores mantêm a aba atual.
  const activeView = hasLoadedOnce ? currentView : START_VIEW
  hasLoadedOnce = true
  return { ...data.state, activeView }
}

export function usePulseGoal() {
  const { saveError, setSaveError } = usePulseGoalContext()
  const { data, error, isLoading, mutate } = useSWR<PulseGoalState>(STATE_KEY, loadPulseGoalState, {
    revalidateOnFocus: false,
    revalidateIfStale: false,
  })
  const state = data ?? createEmptyState()

  const update = async (recipe: (current: PulseGoalState) => PulseGoalState): Promise<boolean> => {
    try {
      await mutate(async (current) => {
        const next = recipe(current ?? createEmptyState())
        const { error: saveError } = await supabase.from(STATE_TABLE).upsert(
          { id: STATE_ROW_ID, state: next, updated_at: new Date().toISOString() },
          { onConflict: 'id' },
        )
        if (saveError) throw saveError
        return next
      }, { revalidate: false })
      setSaveError(null)
      return true
    } catch {
      setSaveError('Não foi possível salvar no banco. Confira o SQL e as políticas RLS do Supabase.')
      return false
    }
  }

  return {
    state,
    isLoading,
    error,
    saveError,
    clearSaveError: () => setSaveError(null),
    setActiveView: (activeView: ViewName) => {
      if (isViewDisabled(activeView)) return Promise.resolve(false)
      // A aba ativa é só estado de interface: não precisa esperar nem gravar no banco.
      currentView = activeView
      return mutate((current) => ({ ...(current ?? createEmptyState()), activeView }), {
        revalidate: false,
      }).then(() => true)
    },
    toggleTask: (taskId: string) =>
      update((current) => {
        const tasks = current.tasks.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task))
        const challengeReached = countDoneTasks(tasks) >= CHALLENGE_TARGET
        return { ...current, tasks, bonusClaimed: current.bonusClaimed || challengeReached }
      }),
    addTask: (draft: TaskDraft) =>
      update((current) => {
        if (!current.categories.some((category) => category.id === draft.categoryId)) return current
        const task = {
          id: createId('t'),
          title: draft.title,
          points: draft.points,
          done: false,
          categoryId: draft.categoryId,
        }
        return { ...current, tasks: [...current.tasks, task] }
      }),
    updateTask: (taskId: string, draft: TaskDraft) =>
      update((current) => ({
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === taskId
            ? { ...task, title: draft.title, points: draft.points, categoryId: draft.categoryId }
            : task,
        ),
      })),
    deleteTask: (taskId: string) =>
      update((current) => ({ ...current, tasks: current.tasks.filter((task) => task.id !== taskId) })),
    addCategory: (draft: CategoryDraft) =>
      update((current) => ({
        ...current,
        categories: [...current.categories, { id: createId('c'), name: draft.name, icon: draft.icon }],
      })),
    updateCategory: (categoryId: string, draft: CategoryDraft) =>
      update((current) => ({
        ...current,
        categories: current.categories.map((category) =>
          category.id === categoryId ? { ...category, name: draft.name, icon: draft.icon } : category,
        ),
      })),
    setCategoryArchived: (categoryId: string, archived: boolean) =>
      update((current) => ({
        ...current,
        categories: current.categories.map((category) =>
          category.id === categoryId ? { ...category, archived } : category,
        ),
      })),
    deleteCategory: (categoryId: string) =>
      update((current) => {
        const fallback =
          current.categories.find((category) => category.id !== categoryId && !category.archived) ??
          current.categories.find((category) => category.id !== categoryId)
        if (!fallback) return current
        return {
          ...current,
          categories: current.categories.filter((category) => category.id !== categoryId),
          tasks: current.tasks.map((task) =>
            task.categoryId === categoryId ? { ...task, categoryId: fallback.id } : task,
          ),
        }
      }),
    saveGoal: (draft: GoalDraft) =>
      update((current) => {
        const goalId = draft.id ?? createId('g')
        const goal = {
          id: goalId,
          name: draft.name,
          targetValue: draft.targetValue,
          progress: clampPercent(draft.progress),
          image: draft.image,
          musicKey: draft.musicKey,
          customAudioUrl: draft.customAudioUrl,
        }
        const exists = current.goals.some((item) => item.id === goalId)
        return {
          ...current,
          goals: exists ? current.goals.map((item) => (item.id === goalId ? goal : item)) : [...current.goals, goal],
          nextGoalId: draft.setAsNext || !current.nextGoalId ? goalId : current.nextGoalId,
        }
      }),
    setPrimaryGoal: (goalId: string) => update((current) => ({ ...current, nextGoalId: goalId })),
    deleteGoal: (goalId: string) =>
      update((current) => {
        const goals = current.goals.filter((goal) => goal.id !== goalId)
        return {
          ...current,
          goals,
          nextGoalId: current.nextGoalId === goalId ? goals[0]?.id ?? '' : current.nextGoalId,
        }
      }),
  }
}

export function useUi() {
  const { data, mutate } = useSWR<UiState>(UI_KEY, null, {
    fallbackData: DEFAULT_UI,
    revalidateOnFocus: false,
  })
  const ui = data ?? DEFAULT_UI

  const patch = (changes: Partial<UiState>) => {
    void mutate((current) => ({ ...(current ?? DEFAULT_UI), ...changes }), { revalidate: false })
  }

  return {
    ui,
    openDrawer: () => patch({ drawerOpen: true }),
    closeDrawer: () => patch({ drawerOpen: false }),
    openGoalModal: (goalId: string | null) => patch({ goalModal: { goalId } }),
    closeGoalModal: () => patch({ goalModal: null }),
    openCategory: (categoryId: string | null) => patch({ openCategoryId: categoryId }),
  }
}
