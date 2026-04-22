'use client'

import { useState, useCallback } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  closestCorners,
} from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { toast } from 'sonner'
import { Plus, Search, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { KanbanColumn } from './KanbanColumn'
import { TaskCard } from './TaskCard'
import { TaskDialog } from '@/components/tasks/TaskDialog'
import { type Task, type Project } from '@/types'
import { cn } from '@/lib/utils'

const COLUMNS = [
  { id: 'new', label: 'Новое' },
  { id: 'in_progress', label: 'В работе' },
  { id: 'waiting', label: 'Ждёт решения' },
  { id: 'paused', label: 'На паузе' },
  { id: 'done', label: 'Завершено' },
] as const

interface KanbanBoardProps {
  initialTasks: Task[]
  projects: Project[]
}

// Exported so KanbanColumn can use it
export function SortableTaskCard({
  task,
  project,
  onClick,
}: {
  task: Task
  project?: Project
  onClick?: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', task },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} className={cn(isDragging && 'opacity-50')}>
      <TaskCard
        task={task}
        project={project}
        isDragging={false}
        onClick={onClick}
        dragHandleProps={{ ...attributes, ...listeners }}
      />
    </div>
  )
}

export function KanbanBoard({ initialTasks, projects }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [filterProject, setFilterProject] = useState<string>('all')

  const projectMap = projects.reduce<Record<string, Project>>((acc, p) => {
    acc[p.id] = p
    return acc
  }, {})

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const filteredTasks = tasks.filter((task) => {
    const project = projectMap[task.projectId]
    if (filterType !== 'all' && project?.type !== filterType) return false
    if (filterPriority !== 'all' && task.priority !== filterPriority) return false
    if (filterProject !== 'all' && task.projectId !== filterProject) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        task.title.toLowerCase().includes(q) ||
        task.description?.toLowerCase().includes(q) ||
        project?.name.toLowerCase().includes(q)
      )
    }
    return true
  })

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      setActiveTask(null)
      const { active, over } = event
      if (!over) return

      const taskId = active.id as string
      const task = tasks.find((t) => t.id === taskId)
      if (!task) return

      let newStatus: string

      if (COLUMNS.some((c) => c.id === over.id)) {
        newStatus = over.id as string
      } else {
        const overTask = tasks.find((t) => t.id === over.id)
        if (!overTask) return
        newStatus = overTask.status
      }

      if (task.status === newStatus) return

      // Optimistic update
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus as Task['status'] } : t)))

      try {
        const res = await fetch(`/api/tasks/${taskId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        })
        if (!res.ok) throw new Error()
      } catch {
        // Revert
        setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: task.status } : t)))
        toast.error('Не удалось обновить статус')
      }
    },
    [tasks]
  )

  const refreshTasks = async () => {
    const qs = filterProject !== 'all' ? `?projectId=${filterProject}` : ''
    const res = await fetch(`/api/tasks${qs}`)
    if (res.ok) {
      const data = await res.json()
      setTasks(data)
    }
  }

  const handleTaskSaved = () => {
    refreshTasks()
  }

  const handleTaskClick = (task: Task) => {
    setEditingTask(task)
    setTaskDialogOpen(true)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-2 border-b bg-white px-6 py-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Поиск задач..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>

        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="h-8 w-32 text-xs">
            <SelectValue placeholder="Тип" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все типы</SelectItem>
            <SelectItem value="work">💼 Работа</SelectItem>
            <SelectItem value="personal">🏠 Личное</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue placeholder="Приоритет" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все приоритеты</SelectItem>
            <SelectItem value="critical">Критический</SelectItem>
            <SelectItem value="high">Высокий</SelectItem>
            <SelectItem value="medium">Средний</SelectItem>
            <SelectItem value="low">Низкий</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterProject} onValueChange={setFilterProject}>
          <SelectTrigger className="h-8 w-44 text-xs">
            <SelectValue placeholder="Проект" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все проекты</SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                  {p.name}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="ml-auto">
          <Button
            size="sm"
            onClick={() => {
              setEditingTask(null)
              setTaskDialogOpen(true)
            }}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Задача
          </Button>
        </div>
      </div>

      {/* Board */}
      <div className="flex-1 overflow-x-auto">
        <div className="flex gap-3 p-6 h-full">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            {COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                id={col.id}
                label={col.label}
                tasks={filteredTasks.filter((t) => t.status === col.id)}
                projects={projectMap}
                onTaskClick={handleTaskClick}
                onAddTask={() => {
                  setEditingTask(null)
                  setTaskDialogOpen(true)
                }}
              />
            ))}

            <DragOverlay>
              {activeTask && (
                <div className="rotate-2 opacity-95 shadow-2xl">
                  <TaskCard
                    task={activeTask}
                    project={projectMap[activeTask.projectId]}
                    isDragging
                  />
                </div>
              )}
            </DragOverlay>
          </DndContext>
        </div>
      </div>

      <TaskDialog
        open={taskDialogOpen}
        onClose={() => {
          setTaskDialogOpen(false)
          setEditingTask(null)
        }}
        task={editingTask}
        projects={projects}
        onSaved={handleTaskSaved}
      />
    </div>
  )
}
