import type { ViewName } from './types'

export interface NavItem {
  view: ViewName
  label: string
  icon: string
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
