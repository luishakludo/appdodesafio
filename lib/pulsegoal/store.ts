'use client'

import useSWR from 'swr'
import { supabase } from '@/lib/supabase/client'
import { START_VIEW, isViewDisabled } from './navigation'
import { usePulseGoalContext } from './user-context'
import {
  clampPercent,
  createEmptyState,
  DAILY_FOCUS_LIMIT,
  getLocalDateKey,
  type DailyFocus,
  type FrivolityCategory,
  type DailyTask,
  type Goal,
  type InvestmentKind,
  type MusicKey,
  type PersonalExpense,
  type PersonalInvestment,
  type PersonalChallenge,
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
  priority?: boolean
}

export interface CategoryDraft {
  name: string
  icon: string
  color: string
}

export interface PersonalInvestmentDraft {
  title: string
  amount: number
  kind: InvestmentKind
}

export interface PersonalExpenseDraft {
  amount: number
  category: FrivolityCategory
}

export interface PersonalChallengeDraft {
  title: string
  commitment: string
  deadline: string | null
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
    (value.color === undefined || (typeof value.color === 'string' && /^#[\da-f]{6}$/i.test(value.color))) &&
    (value.pinned === undefined || typeof value.pinned === 'boolean') &&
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
    typeof value.categoryId === 'string' &&
    (value.priority === undefined || typeof value.priority === 'boolean')
  )
}

function isDailyTask(value: unknown): value is DailyTask {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    (value.completedOn === null || (typeof value.completedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.completedOn)))
  )
}

function isDailyFocus(value: unknown): value is DailyFocus {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    (value.done === undefined || typeof value.done === 'boolean') &&
    (value.tasks === undefined || (Array.isArray(value.tasks) && value.tasks.every((task) =>
      isRecord(task) && typeof task.id === 'string' && typeof task.title === 'string' && typeof task.done === 'boolean',
    )))
  )
}

const INVESTMENT_KINDS: InvestmentKind[] = ['facilidade', 'investimento']
const FRIVOLITY_CATEGORIES: FrivolityCategory[] = ['Comida', 'Roupas', 'Entretenimento', 'Compras', 'Outros']

function isPersonalInvestment(value: unknown): value is PersonalInvestment {
  return isRecord(value) && typeof value.id === 'string' && typeof value.title === 'string' &&
    typeof value.amount === 'number' && Number.isFinite(value.amount) &&
    typeof value.kind === 'string' && INVESTMENT_KINDS.includes(value.kind as InvestmentKind) &&
    typeof value.done === 'boolean'
}

function isPersonalExpense(value: unknown): value is PersonalExpense {
  return isRecord(value) && typeof value.id === 'string' &&
    typeof value.amount === 'number' && Number.isFinite(value.amount) &&
    typeof value.category === 'string' && FRIVOLITY_CATEGORIES.includes(value.category as FrivolityCategory)
}

function isPersonalChallenge(value: unknown): value is PersonalChallenge {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.commitment === 'string' &&
    (value.deadline === null || (typeof value.deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.deadline))) &&
    typeof value.completed === 'boolean' &&
    typeof value.createdAt === 'string'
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
    value.tasks.every(isTask) &&
    (value.dailyTasks === undefined || (Array.isArray(value.dailyTasks) && value.dailyTasks.every(isDailyTask))) &&
    (value.dailyFocuses === undefined || (Array.isArray(value.dailyFocuses) && value.dailyFocuses.every(isDailyFocus))) &&
    (value.personalInvestments === undefined || (Array.isArray(value.personalInvestments) && value.personalInvestments.every(isPersonalInvestment))) &&
    (value.personalExpenses === undefined || (Array.isArray(value.personalExpenses) && value.personalExpenses.every(isPersonalExpense))) &&
    (value.challenges === undefined || (Array.isArray(value.challenges) && value.challenges.every(isPersonalChallenge))) &&
    (value.featuredChallengeId === undefined || typeof value.featuredChallengeId === 'string')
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
  // Ao abrir o app, sempre começa na Home; recargas posteriores mantêm a aba atual.
  const activeView = hasLoadedOnce ? currentView : START_VIEW
  hasLoadedOnce = true
  return {
    ...data.state,
    activeView,
    tasks: data.state.tasks.map((task) => ({ ...task, priority: task.priority === true })),
    dailyTasks: Array.isArray(data.state.dailyTasks) ? data.state.dailyTasks : [],
    dailyFocuses: Array.isArray(data.state.dailyFocuses) ? data.state.dailyFocuses : [],
    personalInvestments: Array.isArray(data.state.personalInvestments) ? data.state.personalInvestments : [],
    personalExpenses: Array.isArray(data.state.personalExpenses) ? data.state.personalExpenses : [],
    challenges: Array.isArray(data.state.challenges) ? data.state.challenges : [],
    featuredChallengeId: typeof data.state.featuredChallengeId === 'string' ? data.state.featuredChallengeId : '',
  }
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
      update((current) => ({
        ...current,
        tasks: current.tasks.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task)),
      })),
    addTask: (draft: TaskDraft) =>
      update((current) => {
        if (!current.categories.some((category) => category.id === draft.categoryId)) return current
        const task = {
          id: createId('t'),
          title: draft.title,
          points: draft.points,
          done: false,
          categoryId: draft.categoryId,
          priority: draft.priority === true,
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
    addDailyTask: (title: string) =>
      update((current) => {
        const normalizedTitle = title.trim().slice(0, 120)
        if (!normalizedTitle) return current
        return {
          ...current,
          dailyTasks: [...current.dailyTasks, { id: createId('d'), title: normalizedTitle, completedOn: null }],
        }
      }),
    toggleDailyTask: (taskId: string, today: string) =>
      update((current) => ({
        ...current,
        dailyTasks: current.dailyTasks.map((task) =>
          task.id === taskId
            ? { ...task, completedOn: task.completedOn === today ? null : today }
            : task,
        ),
      })),
    deleteDailyTask: (taskId: string) =>
      update((current) => ({ ...current, dailyTasks: current.dailyTasks.filter((task) => task.id !== taskId) })),
    addDailyFocus: (title: string) =>
      update((current) => {
        const normalizedTitle = title.trim().slice(0, 120)
        const date = getLocalDateKey()
        const dailyFocusCount = current.dailyFocuses.filter((focus) => focus.date === date).length
        if (!normalizedTitle || dailyFocusCount >= DAILY_FOCUS_LIMIT) return current
        const focus: DailyFocus = {
          id: createId('focus'),
          title: normalizedTitle,
          date,
          done: false,
        }
        return { ...current, dailyFocuses: [...current.dailyFocuses, focus] }
      }),
    toggleDailyFocus: (focusId: string) =>
      update((current) => ({
        ...current,
        dailyFocuses: current.dailyFocuses.map((focus) =>
          focus.id === focusId ? { ...focus, done: !focus.done } : focus,
        ),
      })),
    deleteDailyFocus: (focusId: string) =>
      update((current) => ({ ...current, dailyFocuses: current.dailyFocuses.filter((focus) => focus.id !== focusId) })),
    addChallenge: (draft: PersonalChallengeDraft) =>
      update((current) => {
        const title = draft.title.trim().slice(0, 80)
        const commitment = draft.commitment.trim().slice(0, 240)
        const deadline = draft.deadline && /^\d{4}-\d{2}-\d{2}$/.test(draft.deadline) ? draft.deadline : null
        if (!title || !commitment) return current
        const challenge: PersonalChallenge = {
          id: createId('challenge'),
          title,
          commitment,
          deadline,
          completed: false,
          createdAt: new Date().toISOString(),
        }
        return {
          ...current,
          challenges: [...current.challenges, challenge],
          featuredChallengeId: current.featuredChallengeId || challenge.id,
        }
      }),
    toggleChallenge: (challengeId: string) =>
      update((current) => ({
        ...current,
        challenges: current.challenges.map((challenge) =>
          challenge.id === challengeId ? { ...challenge, completed: !challenge.completed } : challenge,
        ),
      })),
    setFeaturedChallenge: (challengeId: string) =>
      update((current) => ({
        ...current,
        featuredChallengeId: current.challenges.some((challenge) => challenge.id === challengeId && !challenge.completed)
          ? challengeId
          : current.featuredChallengeId,
      })),
    deleteChallenge: (challengeId: string) =>
      update((current) => {
        const challenges = current.challenges.filter((challenge) => challenge.id !== challengeId)
        const wasFeatured = current.featuredChallengeId === challengeId
        return {
          ...current,
          challenges,
          featuredChallengeId: wasFeatured ? challenges.find((challenge) => !challenge.completed)?.id ?? '' : current.featuredChallengeId,
        }
      }),
    setTaskPriority: (taskId: string, priority: boolean) =>
      update((current) => ({
        ...current,
        tasks: current.tasks.map((task) => task.id === taskId ? { ...task, priority } : task),
      })),
    reorderTask: (taskId: string, beforeTaskId: string) =>
      update((current) => {
        const movingTask = current.tasks.find((task) => task.id === taskId)
        const targetTask = current.tasks.find((task) => task.id === beforeTaskId)
        if (!movingTask || !targetTask || movingTask.categoryId !== targetTask.categoryId || taskId === beforeTaskId) {
          return current
        }
        const categoryTasks = current.tasks.filter((task) => task.categoryId === movingTask.categoryId)
        const targetIndex = categoryTasks.findIndex((task) => task.id === beforeTaskId)
        const reordered = categoryTasks.filter((task) => task.id !== taskId)
        reordered.splice(targetIndex, 0, movingTask)
        let index = 0
        return {
          ...current,
          tasks: current.tasks.map((task) => task.categoryId === movingTask.categoryId ? reordered[index++] : task),
        }
      }),
    addPersonalInvestment: (draft: PersonalInvestmentDraft) =>
      update((current) => {
        const title = draft.title.trim()
        if (!title || !Number.isFinite(draft.amount) || draft.amount <= 0) return current
        const item: PersonalInvestment = {
          id: createId('i'),
          title,
          amount: Math.round(draft.amount * 100) / 100,
          kind: draft.kind,
          done: false,
        }
        return { ...current, personalInvestments: [...current.personalInvestments, item] }
      }),
    togglePersonalInvestment: (itemId: string) =>
      update((current) => ({
        ...current,
        personalInvestments: current.personalInvestments.map((item) =>
          item.id === itemId ? { ...item, done: !item.done } : item,
        ),
      })),
    deletePersonalInvestment: (itemId: string) =>
      update((current) => ({
        ...current,
        personalInvestments: current.personalInvestments.filter((item) => item.id !== itemId),
      })),
    addPersonalExpense: (draft: PersonalExpenseDraft) =>
      update((current) => {
        if (!Number.isFinite(draft.amount) || draft.amount <= 0 || !FRIVOLITY_CATEGORIES.includes(draft.category)) return current
        const expense: PersonalExpense = {
          id: createId('e'),
          amount: Math.round(draft.amount * 100) / 100,
          category: draft.category,
        }
        return { ...current, personalExpenses: [...current.personalExpenses, expense] }
      }),
    deletePersonalExpense: (expenseId: string) =>
      update((current) => ({
        ...current,
        personalExpenses: current.personalExpenses.filter((expense) => expense.id !== expenseId),
      })),
    addCategory: (draft: CategoryDraft) =>
      update((current) => ({
        ...current,
        categories: [...current.categories, {
          id: createId('c'),
          name: draft.name,
          icon: draft.icon,
          color: draft.color,
          pinned: false,
        }],
      })),
    updateCategory: (categoryId: string, draft: CategoryDraft) =>
      update((current) => ({
        ...current,
        categories: current.categories.map((category) =>
          category.id === categoryId
            ? { ...category, name: draft.name, icon: draft.icon, color: draft.color }
            : category,
        ),
      })),
    setCategoryArchived: (categoryId: string, archived: boolean) =>
      update((current) => ({
        ...current,
        categories: current.categories.map((category) =>
          category.id === categoryId ? { ...category, archived } : category,
        ),
      })),
    setCategoryPinned: (categoryId: string, pinned: boolean) =>
      update((current) => ({
        ...current,
        categories: current.categories.map((category) =>
          category.id === categoryId ? { ...category, pinned } : category,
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
