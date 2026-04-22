'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Pin, Clock, Zap, AlertCircle, Timer } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { type TaskWithProject } from '@/types'
import { PRIORITY_CONFIG, STATUS_CONFIG, formatDate, formatRelative, isOverdue, staleDays, cn } from '@/lib/utils'

interface TaskBlockProps {
  title: string
  icon: React.ReactNode
  tasks: TaskWithProject[]
  emptyMessage: string
  variant?: 'focus' | 'stale' | 'nodeadline' | 'waiting' | 'pinned'
  onTaskClick?: (task: TaskWithProject) => void
}

export function TaskBlock({ title, icon, tasks, emptyMessage, variant = 'focus', onTaskClick }: TaskBlockProps) {
  const [expanded, setExpanded] = useState(true)

  const accentColors = {
    focus: 'border-l-emerald-400',
    stale: 'border-l-red-400',
    nodeadline: 'border-l-amber-400',
    waiting: 'border-l-amber-500',
    pinned: 'border-l-indigo-400',
  }

  return (
    <div className="rounded-xl border bg-white shadow-sm">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-semibold text-foreground">{title}</span>
          {tasks.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground">
              {tasks.length}
            </span>
          )}
        </div>
        <ChevronRight className={cn('h-4 w-4 text-muted-foreground transition-transform', expanded && 'rotate-90')} />
      </button>

      {expanded && (
        <div className="border-t">
          {tasks.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted-foreground">{emptyMessage}</p>
          ) : (
            <ul className="divide-y">
              {tasks.map((task) => {
                const priority = PRIORITY_CONFIG[task.priority as keyof typeof PRIORITY_CONFIG]
                const status = STATUS_CONFIG[task.status as keyof typeof STATUS_CONFIG]
                const overdue = task.hasDueDate && task.dueDate && isOverdue(task.dueDate)
                const days = staleDays(task.lastActivityAt)

                return (
                  <li
                    key={task.id}
                    onClick={() => onTaskClick?.(task)}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 border-l-2 px-4 py-3 transition-colors hover:bg-muted/40',
                      accentColors[variant]
                    )}
                  >
                    {/* Priority dot */}
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${priority.dot}`} />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn(
                          'text-sm font-medium leading-snug',
                          task.status === 'done' && 'text-muted-foreground line-through'
                        )}>
                          {task.title}
                        </p>
                        <div className="flex shrink-0 items-center gap-1">
                          {task.isPinned && <Pin className="h-3 w-3 text-indigo-500" />}
                          {task.isFocusToday && <Zap className="h-3 w-3 text-emerald-500" />}
                          {task.isWaiting && <Timer className="h-3 w-3 text-amber-500" />}
                        </div>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {/* Project badge */}
                        <Link
                          href={`/projects/${task.project.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: task.project.color }}
                          />
                          {task.project.name}
                        </Link>

                        <span className="text-muted-foreground/40">·</span>

                        {/* Status */}
                        <Badge variant="outline" className={cn('text-xs py-0', status.badge)}>
                          {status.label}
                        </Badge>

                        {/* Deadline or no-deadline */}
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
                        {days >= 7 && (
                          <Badge variant="stale" className="text-xs py-0">
                            <AlertCircle className="h-2.5 w-2.5" />
                            {days}д без движения
                          </Badge>
                        )}
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
