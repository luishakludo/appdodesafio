export type ViewName = 'inicio' | 'tarefas' | 'desafios' | 'estatisticas' | 'perfil' | 'objetivos'
export type MusicKey = 'foco' | 'lofi' | 'energia' | 'custom'
export type SynthKey = Exclude<MusicKey, 'custom'>

export interface Goal {
  id: string
  name: string
  targetValue: number
  progress: number
  image: string
  musicKey: MusicKey
  customAudioUrl: string | null
}

export interface TaskCategory {
  id: string
  name: string
  icon: string
  color?: string
  pinned?: boolean
  archived?: boolean
}

export const DEFAULT_CATEGORY_COLOR = '#FF6A00'

export interface Task {
  id: string
  title: string
  points: number
  done: boolean
  categoryId: string
  priority: boolean
}

export interface DailyTask {
  id: string
  title: string
  completedOn: string | null
}

export interface DailyFocusTask {
  id: string
  title: string
  done: boolean
}

export interface DailyFocus {
  id: string
  title: string
  date: string
  done?: boolean
  tasks?: DailyFocusTask[]
}

export interface PersonalChallenge {
  id: string
  title: string
  commitment: string
  deadline: string | null
  completed: boolean
  createdAt: string
}

export type InvestmentKind = 'facilidade' | 'investimento'
export type FrivolityCategory = 'Comida' | 'Roupas' | 'Entretenimento' | 'Compras' | 'Outros'

export interface PersonalInvestment {
  id: string
  title: string
  amount: number
  kind: InvestmentKind
  done: boolean
}

export interface PersonalExpense {
  id: string
  amount: number
  category: FrivolityCategory
}

export interface PulseGoalState {
  activeView: ViewName
  bonusClaimed: boolean
  nextGoalId: string
  goals: Goal[]
  categories: TaskCategory[]
  tasks: Task[]
  dailyTasks: DailyTask[]
  dailyFocuses: DailyFocus[]
  personalInvestments: PersonalInvestment[]
  personalExpenses: PersonalExpense[]
  challenges: PersonalChallenge[]
  featuredChallengeId: string
}

export const CHALLENGE_TARGET = 3
export const DAILY_FOCUS_LIMIT = 5
export const CHALLENGE_BONUS = 50
export const LEVEL_POINTS_STEP = 50
export const DEFAULT_GOAL_IMAGE = '/images/goal-default.png'
export const DEFAULT_TASK_POINTS = 10
export const TASK_POINTS_MIN = 5
export const TASK_POINTS_MAX = 100

export const CATEGORY_ICON_OPTIONS: readonly string[] = [
  'person',
  'work',
  'favorite',
  'school',
  'home',
  'fitness_center',
  'shopping_cart',
  'savings',
  'groups',
  'flight',
]

export const MUSIC_OPTIONS: ReadonlyArray<{ key: MusicKey; label: string }> = [
  { key: 'foco', label: 'Foco Profundo (Ambient)' },
  { key: 'lofi', label: 'Pulso Lofi (Calmo)' },
  { key: 'energia', label: 'Energia Sintética (Ritmo)' },
  { key: 'custom', label: 'Arquivo de áudio próprio' },
]

export function getMusicLabel(key: MusicKey): string {
  return MUSIC_OPTIONS.find((option) => option.key === key)?.label ?? MUSIC_OPTIONS[0].label
}

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createEmptyState(): PulseGoalState {
  return {
    activeView: 'inicio',
    bonusClaimed: false,
    nextGoalId: '',
    goals: [],
    categories: [],
    tasks: [],
    dailyTasks: [],
    dailyFocuses: [],
    personalInvestments: [],
    personalExpenses: [],
    challenges: [],
    featuredChallengeId: '',
  }
}

const brlFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatBRL(value: number): string {
  return brlFormatter.format(value)
}

export function clampPercent(value: number): number {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? Math.round(Math.min(100, Math.max(0, numeric))) : 0
}

export function normalizeTaskPoints(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TASK_POINTS
  return Math.min(TASK_POINTS_MAX, Math.max(TASK_POINTS_MIN, Math.round(value)))
}

export function countDoneTasks(tasks: Task[]): number {
  return tasks.filter((task) => task.done).length
}

export interface CategoryStats {
  total: number
  done: number
  points: number
  percent: number
}

export function getCategoryStats(tasks: Task[], categoryId: string): CategoryStats {
  const scoped = tasks.filter((task) => task.categoryId === categoryId)
  const done = countDoneTasks(scoped)
  const total = scoped.length
  return {
    total,
    done,
    points: scoped.reduce((sum, task) => (task.done ? sum + task.points : sum), 0),
    percent: total > 0 ? Math.round((done / total) * 100) : 0,
  }
}

export function calcTotalPoints(state: Pick<PulseGoalState, 'tasks' | 'bonusClaimed'>): number {
  const taskPoints = state.tasks.reduce((sum, task) => (task.done ? sum + task.points : sum), 0)
  return taskPoints + (state.bonusClaimed ? CHALLENGE_BONUS : 0)
}

export function getRank(points: number): { level: number; title: string } {
  const level = Math.floor(points / LEVEL_POINTS_STEP) + 1
  const title = level >= 3 ? 'Mestre das Metas' : level === 2 ? 'Focado' : 'Explorador'
  return { level, title }
}

const CHALLENGE_RING_RATIOS = [0.15, 0.72, 0.86, 1] as const

export function getChallengeRingRatio(doneTasks: number): number {
  return CHALLENGE_RING_RATIOS[Math.min(doneTasks, CHALLENGE_TARGET)]
}
