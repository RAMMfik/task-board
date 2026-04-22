import { prisma } from '@/lib/prisma'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Zap, Pin, Timer, Clock, AlertCircle, FolderKanban } from 'lucide-react'
import Link from 'next/link'
import { StatsRow } from '@/components/dashboard/StatsRow'
import { TaskBlock } from '@/components/dashboard/TaskBlock'
import { Badge } from '@/components/ui/badge'
import { PROJECT_STATUS_CONFIG, formatRelative, isStale, cn } from '@/lib/utils'
import { type TaskWithProject } from '@/types'

async function getDashboardData() {
  const staleDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const [
    activeProjects,
    openTasks,
    noDeadlineTasks,
    staleTasks,
    staleProjects,
    focusTasks,
    pinnedTasks,
    waitingTasks,
    noDeadlineTasksList,
    staleTasksList,
  ] = await Promise.all([
    prisma.project.count({ where: { status: 'active' } }),
    prisma.task.count({ where: { status: { not: 'done' } } }),
    prisma.task.count({ where: { hasDueDate: false, status: { not: 'done' } } }),
    prisma.task.count({ where: { lastActivityAt: { lt: staleDate }, status: { not: 'done' } } }),
    prisma.project.findMany({
      where: { lastActivityAt: { lt: staleDate }, status: 'active' },
      include: { _count: { select: { tasks: true } } },
      orderBy: { lastActivityAt: 'asc' },
      take: 6,
    }),
    prisma.task.findMany({
      where: { isFocusToday: true, status: { not: 'done' } },
      include: { project: true },
      orderBy: [{ priority: 'desc' }],
      take: 10,
    }),
    prisma.task.findMany({
      where: { isPinned: true, status: { not: 'done' } },
      include: { project: true },
      orderBy: [{ priority: 'desc' }],
      take: 10,
    }),
    prisma.task.findMany({
      where: { isWaiting: true, status: { not: 'done' } },
      include: { project: true },
      orderBy: [{ priority: 'desc' }],
      take: 10,
    }),
    prisma.task.findMany({
      where: { hasDueDate: false, status: { not: 'done' } },
      include: { project: true },
      orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
      take: 15,
    }),
    prisma.task.findMany({
      where: { lastActivityAt: { lt: staleDate }, status: { not: 'done' } },
      include: { project: true },
      orderBy: { lastActivityAt: 'asc' },
      take: 10,
    }),
  ])

  return {
    activeProjects,
    openTasks,
    noDeadlineTasks,
    staleTasks,
    staleProjects,
    focusTasks: focusTasks as TaskWithProject[],
    pinnedTasks: pinnedTasks as TaskWithProject[],
    waitingTasks: waitingTasks as TaskWithProject[],
    noDeadlineTasksList: noDeadlineTasksList as TaskWithProject[],
    staleTasksList: staleTasksList as TaskWithProject[],
  }
}

export default async function DashboardPage() {
  const data = await getDashboardData()
  const today = format(new Date(), 'EEEE, d MMMM', { locale: ru })
  const todayCapitalized = today.charAt(0).toUpperCase() + today.slice(1)

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="mb-6">
        <p className="text-sm capitalize text-muted-foreground">{todayCapitalized}</p>
        <h1 className="mt-0.5 text-2xl font-bold text-foreground">Обзор</h1>
      </div>

      {/* Stats */}
      <StatsRow
        activeProjects={data.activeProjects}
        openTasks={data.openTasks}
        noDeadlineTasks={data.noDeadlineTasks}
        staleTasks={data.staleTasks}
      />

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Focus today */}
        <TaskBlock
          title="Фокус на сегодня"
          icon={<Zap className="h-4 w-4 text-emerald-500" />}
          tasks={data.focusTasks}
          emptyMessage="Нет задач в фокусе. Выбери самые важные на сегодня."
          variant="focus"
        />

        {/* Waiting for decision */}
        <TaskBlock
          title="Ждёт решения"
          icon={<Timer className="h-4 w-4 text-amber-500" />}
          tasks={data.waitingTasks}
          emptyMessage="Нет задач, ожидающих решения."
          variant="waiting"
        />

        {/* Stale tasks */}
        <TaskBlock
          title="Без движения 7+ дней"
          icon={<AlertCircle className="h-4 w-4 text-red-500" />}
          tasks={data.staleTasksList}
          emptyMessage="Все задачи активны — отлично!"
          variant="stale"
        />

        {/* No deadline */}
        <TaskBlock
          title="Без срока"
          icon={<Clock className="h-4 w-4 text-amber-500" />}
          tasks={data.noDeadlineTasksList}
          emptyMessage="Нет задач без срока — всё под контролем."
          variant="nodeadline"
        />

        {/* Pinned */}
        <div className="lg:col-span-2">
          <TaskBlock
            title="Важно не потерять"
            icon={<Pin className="h-4 w-4 text-indigo-500" />}
            tasks={data.pinnedTasks}
            emptyMessage="Нет закреплённых задач."
            variant="pinned"
          />
        </div>
      </div>

      {/* Stale Projects */}
      {data.staleProjects.length > 0 && (
        <div className="mt-4">
          <div className="rounded-xl border bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b px-4 py-3">
              <FolderKanban className="h-4 w-4 text-red-500" />
              <span className="text-sm font-semibold">Проекты без активности 7+ дней</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground">
                {data.staleProjects.length}
              </span>
            </div>
            <div className="divide-y">
              {data.staleProjects.map((project) => {
                const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG]
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="flex items-center gap-3 border-l-2 border-l-red-300 px-4 py-3 transition-colors hover:bg-muted/40"
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{project.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Последняя активность: {formatRelative(project.lastActivityAt)} ·{' '}
                        {project._count?.tasks ?? 0} задач
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={project.type === 'work' ? 'work' : 'personal'}
                        className="text-xs"
                      >
                        {project.type === 'work' ? 'Работа' : 'Личное'}
                      </Badge>
                      <Badge variant="outline" className={cn('text-xs', statusConfig.badge)}>
                        {statusConfig.label}
                      </Badge>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
