import type { ViewName } from './types'

export interface NavItem {
  view: ViewName
  label: string
  icon: string
}

export const START_VIEW: ViewName = 'inicio'

export const DISABLED_VIEWS: readonly ViewName[] = ['desafios']

export function isViewDisabled(view: ViewName): boolean {
  return DISABLED_VIEWS.includes(view)
}

export const DOCK_ITEMS: NavItem[] = [
  { view: 'perfil', label: 'Conta', icon: 'person' },
  { view: 'desafios', label: 'Desafio', icon: 'deployed_code' },
  { view: 'inicio', label: 'Início', icon: 'home' },
  { view: 'tarefas', label: 'Tarefas', icon: 'checklist' },
  { view: 'estatisticas', label: 'Investimentos', icon: 'savings' },
]

export const DRAWER_ITEMS: NavItem[] = [
  { view: 'inicio', label: 'Início', icon: 'home' },
  { view: 'tarefas', label: 'Tarefas', icon: 'checklist' },
  { view: 'estatisticas', label: 'Investimentos', icon: 'savings' },
  { view: 'objetivos', label: 'Meus Objetivos', icon: 'image' },
  { view: 'desafios', label: 'Desafio', icon: 'deployed_code' },
  { view: 'perfil', label: 'Conta', icon: 'person' },
]
