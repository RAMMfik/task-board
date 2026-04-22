import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  comment: z.string().optional().nullable(),
  status: z.enum(['new', 'in_progress', 'waiting', 'paused', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  projectId: z.string().optional(),
  hasDueDate: z.boolean().optional(),
  dueDate: z.string().datetime().optional().nullable(),
  isPinned: z.boolean().optional(),
  isWaiting: z.boolean().optional(),
  isFocusToday: z.boolean().optional(),
})

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const task = await prisma.task.findUnique({
    where: { id: params.id },
    include: { project: true },
  })
  if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(task)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const { dueDate, ...rest } = parsed.data

  const task = await prisma.task.update({
    where: { id: params.id },
    data: {
      ...rest,
      ...(dueDate !== undefined ? { dueDate: dueDate ? new Date(dueDate) : null } : {}),
      lastActivityAt: new Date(),
    },
    include: { project: true },
  })

  // Update project's lastActivityAt
  await prisma.project.update({
    where: { id: task.projectId },
    data: { lastActivityAt: new Date() },
  })

  return NextResponse.json(task)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const task = await prisma.task.delete({ where: { id: params.id } })

  await prisma.project.update({
    where: { id: task.projectId },
    data: { lastActivityAt: new Date() },
  })

  return NextResponse.json({ ok: true })
}
