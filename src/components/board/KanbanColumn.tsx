import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { cn } from '@/lib/utils'
import { type Task, type Project } from '@/types'
import { SortableTaskCard } from './KanbanBoard'

const COLUMN_STYLES: Record<string, { header: string; count: string; dot: string }> = {
  new: {
    header: 'bg-slate-50 border-slate-200',
    count: 'bg-slate-200 text-slate-700',
    dot: 'bg-slate-400',
  },
  in_progress: {
    header: 'bg-blue-50 border-blue-200',
    count: 'bg-blue-100 text-blue-700',
    dot: 'bg-blue-500',
  },
  waiting: {
    header: 'bg-amber-50 border-amber-200',
    count: 'bg-amber-100 text-amber-700',
    dot: 'bg-amber-500',
  },
  paused: {
    header: 'bg-gray-50 border-gray-200',
    count: 'bg-gray-200 text-gray-600',
    dot: 'bg-gray-400',
  },
  done: {
    header: 'bg-green-50 border-green-200',
    count: 'bg-green-100 text-green-700',
    dot: 'bg-green-500',
  },
}

interface KanbanColumnProps {
  id: string
  label: string
  tasks: Task[]
  projects: Record<string, Project>
  onTaskClick: (task: Task) => void
  onAddTask?: () => void
}

export function KanbanColumn({ id, label, tasks, projects, onTaskClick, onAddTask }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { type: 'column', columnId: id },
  })

  const styles = COLUMN_STYLES[id] ?? COLUMN_STYLES.new
  const taskIds = tasks.map((t) => t.id)

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl border bg-slate-50/80">
      {/* Column header */}
      <div className={cn('flex items-center gap-2 rounded-t-xl border-b px-3 py-2.5', styles.header)}>
        <span className={cn('h-2.5 w-2.5 rounded-full', styles.dot)} />
        <span className="text-sm font-semibold text-foreground">{label}</span>
        <span className={cn('ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium', styles.count)}>
          {tasks.length}
        </span>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex flex-1 flex-col gap-2 overflow-y-auto p-2 transition-colors scrollbar-thin',
          'min-h-[120px] max-h-[calc(100vh-220px)]',
          isOver && 'bg-primary/5 rounded-b-xl'
        )}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              project={projects[task.projectId]}
              onClick={() => onTaskClick(task)}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className={cn(
            'flex flex-1 items-center justify-center rounded-lg border-2 border-dashed py-6 transition-colors',
            isOver ? 'border-primary/50 bg-primary/5' : 'border-slate-200'
          )}>
            <p className="text-xs text-muted-foreground">Перетащи сюда</p>
          </div>
        )}
      </div>
    </div>
  )
}
