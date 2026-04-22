import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  comment: z.string().optional().nullable(),
  status: z.enum(['new', 'in_progress', 'waiting', 'paused', 'done']).default('new'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  hasDueDate: z.boolean().default(false),
  dueDate: z.string().datetime().optional().nullable(),
  isPinned: z.boolean().default(false),
  isWaiting: z.boolean().default(false),
  isFocusToday: z.boolean().default(false),
})

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const projectId = searchParams.get('projectId')
  const status = searchParams.get('status')
  const priority = searchParams.get('priority')
  const type = searchParams.get('type')
  const noDeadline = searchParams.get('noDeadline')
  const stale = searchParams.get('stale')
  const search = searchParams.get('q')

  const staleDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const tasks = await prisma.task.findMany({
    where: {
      ...(projectId ? { projectId } : {}),
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
      ...(noDeadline === 'true' ? { hasDueDate: false, status: { not: 'done' } } : {}),
      ...(stale === 'true' ? { lastActivityAt: { lt: staleDate }, status: { not: 'done' } } : {}),
      ...(type ? { project: { type } } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search } },
              { description: { contains: search } },
            ],
          }
        : {}),
    },
    include: { project: true },
    orderBy: { lastActivityAt: 'desc' },
  })

  return NextResponse.json(tasks)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { dueDate, ...rest } = parsed.data
  const task = await prisma.task.create({
    data: {
      ...rest,
      dueDate: dueDate ? new Date(dueDate) : null,
    },
    include: { project: true },
  })

  // Update project's lastActivityAt
  await prisma.project.update({
    where: { id: task.projectId },
    data: { lastActivityAt: new Date() },
  })

  return NextResponse.json(task, { status: 201 })
}
