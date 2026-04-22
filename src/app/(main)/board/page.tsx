import { prisma } from '@/lib/prisma'
import { KanbanBoard } from '@/components/board/KanbanBoard'
import { type Task, type Project } from '@/types'

export default async function BoardPage() {
  const [tasks, projects] = await Promise.all([
    prisma.task.findMany({
      include: { project: true },
      orderBy: { lastActivityAt: 'desc' },
    }),
    prisma.project.findMany({
      where: { status: { not: 'archived' } },
      orderBy: { name: 'asc' },
    }),
  ])

  return (
    <div className="flex h-screen flex-col">
      <div className="border-b bg-white px-6 py-4">
        <h1 className="text-xl font-bold text-foreground">Канбан доска</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {tasks.filter((t) => t.status !== 'done').length} открытых задач по{' '}
          {projects.length} проектам
        </p>
      </div>
      <div className="flex-1 overflow-hidden">
        <KanbanBoard initialTasks={tasks as Task[]} projects={projects as Project[]} />
      </div>
    </div>
  )
}
