import Link from 'next/link'
import { MoreHorizontal, ListTodo, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { type Project } from '@/types'
import { PROJECT_STATUS_CONFIG, formatRelative, isStale, cn } from '@/lib/utils'

interface ProjectCardProps {
  project: Project & { _count?: { tasks: number } }
  openTaskCount?: number
  onEdit: (project: Project) => void
  onDelete: (projectId: string) => void
}

export function ProjectCard({ project, openTaskCount = 0, onEdit, onDelete }: ProjectCardProps) {
  const stale = isStale(project.lastActivityAt)
  const statusConfig = PROJECT_STATUS_CONFIG[project.status as keyof typeof PROJECT_STATUS_CONFIG]

  return (
    <div
      className={cn(
        'group relative flex flex-col rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md',
        stale && 'border-red-100'
      )}
    >
      {/* Color bar */}
      <div
        className="h-1.5 w-full rounded-t-xl"
        style={{ backgroundColor: project.color }}
      />

      <div className="flex flex-1 flex-col p-4">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/projects/${project.id}`}
            className="min-w-0 flex-1"
          >
            <h3 className="truncate text-sm font-semibold text-foreground hover:text-primary">
              {project.name}
            </h3>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="opacity-0 transition-opacity group-hover:opacity-100"
                onClick={(e) => e.preventDefault()}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(project)}>
                Редактировать
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => onDelete(project.id)}
              >
                Удалить
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Description */}
        {project.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{project.description}</p>
        )}

        {/* Badges row */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Badge variant={project.type === 'work' ? 'work' : 'personal'}>
            {project.type === 'work' ? '💼 Работа' : '🏠 Личное'}
          </Badge>
          <Badge variant="outline" className={cn('text-xs', statusConfig.badge)}>
            {statusConfig.label}
          </Badge>
          {stale && (
            <Badge variant="stale" className="text-xs">
              Нет активности
            </Badge>
          )}
        </div>

        {/* Stats */}
        <div className="mt-auto pt-3">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <ListTodo className="h-3 w-3" />
              {openTaskCount} открытых
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatRelative(project.lastActivityAt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
