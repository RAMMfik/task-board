'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Plus, MoreHorizontal, Pencil, ListTodo, Check, Clock, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TaskCard } from '@/components/board/TaskCard'
import { TaskDialog } from '@/components/tasks/TaskDialog'
import { ProjectDialog } from '@/components/projects/ProjectDialog'
import { type Project, type Task } from '@/types'
import {
  PROJECT_STATUS_CONFIG,
  STATUS_CONFIG,
  PRIORITY_CONFIG,
  formatDate,
  formatRelative,
  isStale,
  cn,
} from '@/lib/utils'

export default function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('all')
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [projectDialogOpen, setProjectDialogOpen] = useState(false)

  const load = useCallback(async () => {
    const res = await fetch(`/api/projects/${id}`)
    if (!res.ok) { router.push('/projects'); return }
    const data = await res.json()
    setProject(data)
    setTasks(data.tasks ?? [])
    setLoading(false)
  }, [id, router])

  useEffect(() => { load() }, [load])

  const handleDeleteProject = async () => {
    if (!confirm('Удалить проект и все его задачи?')) return
    await fetch(`/api/projects/${id}`, { method: 'DELETE' })
    toast.success('Проект удалён')
    router.push('/projects')
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Удалить задачу?')) return
    await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
    toast.success('Задача удалена')
    load()
  }

  const handleQuickStatusChange = async (taskId: string, status: string) => {
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    load()
  }

  if (loading || !project) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded bg-muted" />
          <div className="h-20 animate-pulse rounded-xl bg-muted" />
          <div className="grid grid-cols-3 gap-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG]
  const stale = isStale(project.lastActivityAt)

  const filteredTasks = filterStatus === 'all'
    ? tasks
    : tasks.filter((t) => t.status === filterStatus)

  const openTasks = tasks.filter((t) => t.status !== 'done')
  const doneTasks = tasks.filter((t) => t.status === 'done')
  const noDeadlineTasks = openTasks.filter((t) => !t.hasDueDate)
  const staleTasks = openTasks.filter((t) => isStale(t.lastActivityAt))

  return (
    <div className="p-6">
      {/* Back */}
      <Link
        href="/projects"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Проекты
      </Link>

      {/* Project header */}
      <div className="mb-6 rounded-xl border bg-white p-5 shadow-sm">
        <div className="flex items-start gap-4">
          {/* Color dot */}
          <div
            className="mt-0.5 h-10 w-10 shrink-0 rounded-xl"
            style={{ backgroundColor: project.color }}
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl font-bold text-foreground">{project.name}</h1>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setProjectDialogOpen(true)}
                >
                  <Pencil className="mr-1.5 h-3.5 w-3.5" />
                  Изменить
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive" onClick={handleDeleteProject}>
                      Удалить проект
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {project.description && (
              <p className="mt-1 text-sm text-muted-foreground">{project.description}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge variant={project.type === 'work' ? 'work' : 'personal'}>
                {project.type === 'work' ? '💼 Работа' : '🏠 Личное'}
              </Badge>
              <Badge variant="outline" className={cn('text-xs', statusConfig.badge)}>
                {statusConfig.label}
              </Badge>
              {stale && (
                <Badge variant="stale" className="text-xs">
                  <AlertCircle className="h-2.5 w-2.5" />
                  Нет активности давно
                </Badge>
              )}
              <span className="text-xs text-muted-foreground">
                Активность: {formatRelative(project.lastActivityAt)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Всего задач', value: tasks.length, icon: ListTodo, color: 'text-slate-600' },
          { label: 'Открытых', value: openTasks.length, icon: Clock, color: 'text-blue-600' },
          { label: 'Завершено', value: doneTasks.length, icon: Check, color: 'text-green-600' },
          { label: 'Без срока', value: noDeadlineTasks.length, icon: AlertCircle, color: 'text-amber-600' },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 ${stat.color}`} />
                <span className="text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <p className={`mt-1 text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          )
        })}
      </div>

      {/* Tasks section */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold">Задачи</h2>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="h-7 w-40 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все</SelectItem>
                <SelectItem value="new">Новые</SelectItem>
                <SelectItem value="in_progress">В работе</SelectItem>
                <SelectItem value="waiting">Ждёт решения</SelectItem>
                <SelectItem value="paused">На паузе</SelectItem>
                <SelectItem value="done">Завершённые</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button
            size="sm"
            onClick={() => { setEditingTask(null); setTaskDialogOpen(true) }}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Задача
          </Button>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-14 text-center">
            <p className="text-sm font-medium text-muted-foreground">Задач нет</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => { setEditingTask(null); setTaskDialogOpen(true) }}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Добавить задачу
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTasks.map((task) => (
              <div key={task.id} className="group relative">
                <TaskCard
                  task={task}
                  project={project}
                  onClick={() => { setEditingTask(task); setTaskDialogOpen(true) }}
                />
                {/* Quick actions overlay */}
                <div className="absolute right-2 top-2 hidden gap-1 group-hover:flex">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="h-6 w-6 bg-white shadow-sm"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreHorizontal className="h-3 w-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenuItem onClick={() => { setEditingTask(task); setTaskDialogOpen(true) }}>
                        Редактировать
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {['new', 'in_progress', 'waiting', 'paused', 'done'].map((s) => (
                        <DropdownMenuItem
                          key={s}
                          disabled={task.status === s}
                          onClick={() => handleQuickStatusChange(task.id, s)}
                        >
                          {STATUS_CONFIG[s as keyof typeof STATUS_CONFIG]?.label ?? s}
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        Удалить
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <TaskDialog
        open={taskDialogOpen}
        onClose={() => { setTaskDialogOpen(false); setEditingTask(null) }}
        task={editingTask}
        projects={[project]}
        defaultProjectId={project.id}
        onSaved={load}
      />

      <ProjectDialog
        open={projectDialogOpen}
        onClose={() => setProjectDialogOpen(false)}
        project={project}
        onSaved={load}
      />
    </div>
  )
}
