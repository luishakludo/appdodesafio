import { CategoryDetail } from '@/components/pulsegoal/category-detail'
import { CategoryOverview } from '@/components/pulsegoal/category-overview'
import { usePulseGoal, useUi } from '@/lib/pulsegoal/store'

export function TasksView() {
  const { state } = usePulseGoal()
  const { ui } = useUi()
  const openedCategory = state.categories.find((category) => category.id === ui.openCategoryId)

  if (openedCategory) return <CategoryDetail category={openedCategory} />
  return <CategoryOverview />
}
