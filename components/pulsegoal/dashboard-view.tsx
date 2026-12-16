import { ChallengeCore } from '@/components/pulsegoal/challenge-core'
import { DashboardTasksCard } from '@/components/pulsegoal/dashboard-tasks-card'
import { NextGoalCard } from '@/components/pulsegoal/next-goal-card'

export function DashboardView() {
  return (
    <div className="flex w-full flex-col items-center gap-gutter-lg">
      <NextGoalCard />
      <ChallengeCore />
      <DashboardTasksCard />
    </div>
  )
}
