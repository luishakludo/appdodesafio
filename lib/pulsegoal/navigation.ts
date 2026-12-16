import type { ViewName } from './types'

export interface NavItem {
  view: ViewName
  label: string
  icon: string
}

export const START_VIEW: ViewName = 'tarefas'

// Abas desabilitadas por enquanto: continuam visíveis, mas não podem ser abertas.
export const DISABLED_VIEWS: readonly ViewName[] = ['inicio', 'desafios']

export function isViewDisabled(view: ViewName): boolean {
  return DISABLED_VIEWS.includes(view)
}

export const DOCK_ITEMS: NavItem[] = [
  { view: 'inicio', label: 'Início', icon: 'home' },
  { view: 'tarefas', label: 'Tarefas', icon: 'checklist' },
  { view: 'desafios', label: 'Desafios', icon: 'deployed_code' },
  { view: 'perfil', label: 'Perfil', icon: 'person' },
]

export const DRAWER_ITEMS: NavItem[] = [
  { view: 'inicio', label: 'Início', icon: 'home' },
  { view: 'tarefas', label: 'Tarefas', icon: 'checklist' },
  { view: 'objetivos', label: 'Meus Objetivos', icon: 'image' },
  { view: 'desafios', label: 'Desafios', icon: 'deployed_code' },
  { view: 'perfil', label: 'Perfil', icon: 'person' },
]
