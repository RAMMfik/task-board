import { Clock, Pin, Zap, Timer, AlertCircle, GripVertical } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { type Task, type Project } from '@/types'
import {
  PRIORITY_CONFIG,
  formatDate,
  isOverdue,
  isStale,
  staleDays,
  cn,
} from '@/lib/utils'

interface TaskCardProps {
  task: Task
  project?: Project
  isDragging?: boolean
  onClick?: () => void
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
}

export function TaskCard({ task, project, isDragging, onClick, dragHandleProps }: TaskCardProps) {
  const priority = PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG]
  const overdue = task.hasDueDate && task.dueDate && isOverdue(task.dueDate)
  const stale = isStale(task.lastActivityAt)
  const days = staleDays(task.lastActivityAt)

  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative cursor-pointer rounded-lg border bg-white p-3 shadow-sm transition-all',
        'border-l-[3px] hover:shadow-md',
        priority.border,
        isDragging && 'rotate-1 shadow-lg opacity-90',
        stale && !isDragging && 'border-r border-r-red-100',
        task.status === 'done' && 'opacity-60'
      )}
    >
      {/* Drag handle */}
      <div
        {...dragHandleProps}
        className="absolute right-1 top-2 cursor-grab opacity-0 transition-opacity group-hover:opacity-30 active:cursor-grabbing active:opacity-50"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      {/* Flags row */}
      {(task.isPinned || task.isFocusToday || task.isWaiting) && (
        <div className="mb-1.5 flex items-center gap-1">
          {task.isFocusToday && (
            <span title="Фокус на сегодня"><Zap className="h-3 w-3 text-emerald-500" /></span>
          )}
          {task.isPinned && (
            <span title="Важно не потерять"><Pin className="h-3 w-3 text-indigo-500" /></span>
          )}
          {task.isWaiting && (
            <span title="Ждёт решения"><Timer className="h-3 w-3 text-amber-500" /></span>
          )}
        </div>
      )}

      {/* Title */}
      <p
        className={cn(
          'pr-5 text-sm font-medium leading-snug text-foreground',
          task.status === 'done' && 'line-through text-muted-foreground'
        )}
      >
        {task.title}
      </p>

      {/* Description preview */}
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>
      )}

      {/* Comment */}
      {task.comment && (
        <p className="mt-1 rounded bg-muted/60 px-2 py-1 text-xs text-muted-foreground italic line-clamp-1">
          {task.comment}
        </p>
      )}

      {/* Meta row */}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {/* Project */}
        {project && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: project.color }}
            />
            <span className="max-w-[100px] truncate">{project.name}</span>
          </span>
        )}

        {/* Priority badge */}
        <Badge variant="outline" className={cn('text-xs py-0', priority.badge)}>
          {priority.label}
        </Badge>

        {/* Deadline / no-deadline */}
        {task.hasDueDate && task.dueDate ? (
          <Badge
            variant="outline"
            className={cn(
              'text-xs py-0',
              overdue
                ? 'bg-red-50 text-red-600 border-red-200'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            )}
          >
            <Clock className="h-2.5 w-2.5" />
            {formatDate(task.dueDate)}
          </Badge>
        ) : (
          <Badge variant="nodeadline" className="text-xs py-0">
            <Clock className="h-2.5 w-2.5" />
            Без срока
          </Badge>
        )}

        {/* Stale indicator */}
        {stale && (
          <Badge variant="stale" className="text-xs py-0">
            <AlertCircle className="h-2.5 w-2.5" />
            {days}д
          </Badge>
        )}
      </div>
    </div>
  )
}
