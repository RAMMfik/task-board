import { FolderKanban, ListTodo, Clock, AlertCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'

interface StatsRowProps {
  activeProjects: number
  openTasks: number
  noDeadlineTasks: number
  staleTasks: number
}

const stats = [
  {
    key: 'activeProjects' as const,
    label: 'Активных проектов',
    icon: FolderKanban,
    iconBg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
    valueBg: 'text-indigo-700',
  },
  {
    key: 'openTasks' as const,
    label: 'Открытых задач',
    icon: ListTodo,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    valueBg: 'text-blue-700',
  },
  {
    key: 'noDeadlineTasks' as const,
    label: 'Задач без срока',
    icon: Clock,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    valueBg: 'text-amber-700',
  },
  {
    key: 'staleTasks' as const,
    label: 'Без движения 7+ дней',
    icon: AlertCircle,
    iconBg: 'bg-red-50',
    iconColor: 'text-red-500',
    valueBg: 'text-red-600',
  },
]

export function StatsRow({ activeProjects, openTasks, noDeadlineTasks, staleTasks }: StatsRowProps) {
  const values = { activeProjects, openTasks, noDeadlineTasks, staleTasks }

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon
        const value = values[stat.key]
        return (
          <Card key={stat.key} className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                <p className={`mt-1.5 text-2xl font-bold ${stat.valueBg}`}>{value}</p>
              </div>
              <div className={`rounded-lg p-2 ${stat.iconBg}`}>
                <Icon className={`h-4 w-4 ${stat.iconColor}`} />
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
