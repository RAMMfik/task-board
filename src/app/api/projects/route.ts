import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  type: z.enum(['work', 'personal']),
  status: z.enum(['active', 'paused', 'done', 'archived']).default('active'),
  color: z.string().default('#6366f1'),
})

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const type = searchParams.get('type')
  const status = searchParams.get('status')

  const projects = await prisma.project.findMany({
    where: {
      ...(type ? { type } : {}),
      ...(status ? { status } : {}),
    },
    include: {
      _count: { select: { tasks: true } },
      tasks: {
        where: { status: { not: 'done' } },
        select: { id: true, status: true, priority: true },
      },
    },
    orderBy: { lastActivityAt: 'desc' },
  })

  return NextResponse.json(projects)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = createSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const project = await prisma.project.create({ data: parsed.data })
  return NextResponse.json(project, { status: 201 })
}
