import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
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

    prisma.task.count({
      where: { lastActivityAt: { lt: staleDate }, status: { not: 'done' } },
    }),

    prisma.project.findMany({
      where: { lastActivityAt: { lt: staleDate }, status: 'active' },
      include: { _count: { select: { tasks: true } } },
      orderBy: { lastActivityAt: 'asc' },
      take: 5,
    }),

    prisma.task.findMany({
      where: { isFocusToday: true, status: { not: 'done' } },
      include: { project: true },
      orderBy: [{ priority: 'desc' }, { lastActivityAt: 'desc' }],
      take: 10,
    }),

    prisma.task.findMany({
      where: { isPinned: true, status: { not: 'done' } },
      include: { project: true },
      orderBy: [{ priority: 'desc' }, { lastActivityAt: 'desc' }],
      take: 10,
    }),

    prisma.task.findMany({
      where: { isWaiting: true, status: { not: 'done' } },
      include: { project: true },
      orderBy: [{ priority: 'desc' }, { lastActivityAt: 'desc' }],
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

  return NextResponse.json({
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
  })
}
