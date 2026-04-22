export type ProjectType = 'work' | 'personal'
export type ProjectStatus = 'active' | 'paused' | 'done' | 'archived'
export type TaskStatus = 'new' | 'in_progress' | 'waiting' | 'paused' | 'done'
export type Priority = 'low' | 'medium' | 'high' | 'critical'

export interface Project {
  id: string
  name: string
  description: string | null
  type: ProjectType
  status: ProjectStatus
  color: string
  createdAt: Date | string
  updatedAt: Date | string
  lastActivityAt: Date | string
  tasks?: Task[]
  _count?: { tasks: number }
}

export interface Task {
  id: string
  projectId: string
  project?: Project
  title: string
  description: string | null
  comment: string | null
  status: TaskStatus
  priority: Priority
  hasDueDate: boolean
  dueDate: Date | string | null
  isPinned: boolean
  isWaiting: boolean
  isFocusToday: boolean
  createdAt: Date | string
  updatedAt: Date | string
  lastActivityAt: Date | string
}

export interface TaskWithProject extends Task {
  project: Project
}

export interface DashboardStats {
  activeProjects: number
  openTasks: number
  noDeadlineTasks: number
  staleTasks: number
  staleProjects: Project[]
  focusTasks: TaskWithProject[]
  pinnedTasks: TaskWithProject[]
  waitingTasks: TaskWithProject[]
  noDeadlineTasksList: TaskWithProject[]
  staleTasksList: TaskWithProject[]
}

export interface KanbanColumn {
  id: TaskStatus
  label: string
}

export type CreateProjectInput = {
  name: string
  description?: string
  type: ProjectType
  status: ProjectStatus
  color: string
}

export type UpdateProjectInput = Partial<CreateProjectInput>

export type CreateTaskInput = {
  projectId: string
  title: string
  description?: string
  comment?: string
  status: TaskStatus
  priority: Priority
  hasDueDate: boolean
  dueDate?: string | null
  isPinned: boolean
  isWaiting: boolean
  isFocusToday: boolean
}

export type UpdateTaskInput = Partial<CreateTaskInput>
