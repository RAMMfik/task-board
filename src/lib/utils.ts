import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, format, isToday, isTomorrow, isPast } from 'date-fns'
import { ru } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—'
  const d = new Date(date)
  if (isToday(d)) return 'Сегодня'
  if (isTomorrow(d)) return 'Завтра'
  return format(d, 'd MMM yyyy', { locale: ru })
}

export function formatDateShort(date: Date | string | null | undefined): string {
  if (!date) return '—'
  return format(new Date(date), 'd MMM', { locale: ru })
}

export function formatRelative(date: Date | string | null | undefined): string {
  if (!date) return '—'
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: ru })
}

export function isStale(date: Date | string | null | undefined, days = 7): boolean {
  if (!date) return false
  const d = new Date(date)
  const threshold = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  return d < threshold
}

export function isOverdue(date: Date | string | null | undefined): boolean {
  if (!date) return false
  return isPast(new Date(date))
}

export function staleDays(date: Date | string | null | undefined): number {
  if (!date) return 0
  const diff = Date.now() - new Date(date).getTime()
  return Math.floor(diff / (24 * 60 * 60 * 1000))
}

export const PRIORITY_CONFIG = {
  low: {
    label: 'Низкий',
    badge: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
    border: 'border-l-slate-300',
  },
  medium: {
    label: 'Средний',
    badge: 'bg-blue-50 text-blue-600 border-blue-200',
    dot: 'bg-blue-400',
    border: 'border-l-blue-400',
  },
  high: {
    label: 'Высокий',
    badge: 'bg-orange-50 text-orange-600 border-orange-200',
    dot: 'bg-orange-500',
    border: 'border-l-orange-400',
  },
  critical: {
    label: 'Критический',
    badge: 'bg-red-50 text-red-600 border-red-200',
    dot: 'bg-red-500',
    border: 'border-l-red-500',
  },
} as const

export const STATUS_CONFIG = {
  new: {
    label: 'Новое',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    column: 'slate',
  },
  in_progress: {
    label: 'В работе',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    column: 'blue',
  },
  waiting: {
    label: 'Ждет решения',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    column: 'amber',
  },
  paused: {
    label: 'На паузе',
    badge: 'bg-gray-100 text-gray-600 border-gray-200',
    column: 'gray',
  },
  done: {
    label: 'Завершено',
    badge: 'bg-green-50 text-green-700 border-green-200',
    column: 'green',
  },
} as const

export const PROJECT_STATUS_CONFIG = {
  active: { label: 'Активный', badge: 'bg-green-50 text-green-700 border-green-200' },
  paused: { label: 'На паузе', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  done: { label: 'Завершён', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  archived: { label: 'Архив', badge: 'bg-gray-100 text-gray-500 border-gray-200' },
} as const

export const PROJECT_COLORS = [
  { value: '#6366f1', label: 'Индиго' },
  { value: '#3b82f6', label: 'Синий' },
  { value: '#10b981', label: 'Изумрудный' },
  { value: '#f59e0b', label: 'Янтарный' },
  { value: '#ef4444', label: 'Красный' },
  { value: '#8b5cf6', label: 'Фиолетовый' },
  { value: '#ec4899', label: 'Розовый' },
  { value: '#14b8a6', label: 'Бирюзовый' },
  { value: '#f97316', label: 'Оранжевый' },
  { value: '#6b7280', label: 'Серый' },
]

export const TASK_STATUSES = ['new', 'in_progress', 'waiting', 'paused', 'done'] as const
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const
export const PROJECT_TYPES = ['work', 'personal'] as const
export const PROJECT_STATUSES = ['active', 'paused', 'done', 'archived'] as const
