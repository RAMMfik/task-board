'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { type Task, type Project } from '@/types'

const schema = z.object({
  title: z.string().min(1, 'Введите название'),
  description: z.string().optional(),
  comment: z.string().optional(),
  projectId: z.string().min(1, 'Выберите проект'),
  status: z.enum(['new', 'in_progress', 'waiting', 'paused', 'done']),
  priority: z.enum(['low', 'medium', 'high', 'critical']),
  hasDueDate: z.boolean(),
  dueDate: z.string().optional(),
  isPinned: z.boolean(),
  isWaiting: z.boolean(),
  isFocusToday: z.boolean(),
})

type FormValues = z.infer<typeof schema>

interface TaskDialogProps {
  open: boolean
  onClose: () => void
  task?: Task | null
  projects: Project[]
  defaultProjectId?: string
  onSaved: () => void
}

export function TaskDialog({ open, onClose, task, projects, defaultProjectId, onSaved }: TaskDialogProps) {
  const isEdit = !!task

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      comment: '',
      projectId: defaultProjectId ?? '',
      status: 'new',
      priority: 'medium',
      hasDueDate: false,
      dueDate: '',
      isPinned: false,
      isWaiting: false,
      isFocusToday: false,
    },
  })

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description ?? '',
        comment: task.comment ?? '',
        projectId: task.projectId,
        status: task.status,
        priority: task.priority,
        hasDueDate: task.hasDueDate,
        dueDate: task.dueDate
          ? new Date(task.dueDate).toISOString().split('T')[0]
          : '',
        isPinned: task.isPinned,
        isWaiting: task.isWaiting,
        isFocusToday: task.isFocusToday,
      })
    } else {
      reset({
        title: '',
        description: '',
        comment: '',
        projectId: defaultProjectId ?? '',
        status: 'new',
        priority: 'medium',
        hasDueDate: false,
        dueDate: '',
        isPinned: false,
        isWaiting: false,
        isFocusToday: false,
      })
    }
  }, [task, defaultProjectId, reset, open])

  const hasDueDate = watch('hasDueDate')

  const onSubmit = async (values: FormValues) => {
    const body = {
      ...values,
      description: values.description || null,
      comment: values.comment || null,
      dueDate: values.hasDueDate && values.dueDate
        ? new Date(values.dueDate).toISOString()
        : null,
    }

    const url = isEdit ? `/api/tasks/${task!.id}` : '/api/tasks'
    const method = isEdit ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      toast.error('Ошибка при сохранении задачи')
      return
    }

    toast.success(isEdit ? 'Задача обновлена' : 'Задача создана')
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Редактировать задачу' : 'Новая задача'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="title">Название *</Label>
            <Input id="title" placeholder="Что нужно сделать?" {...register('title')} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              placeholder="Детали задачи..."
              rows={2}
              {...register('description')}
            />
          </div>

          {/* Project + Status row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Проект *</Label>
              <Select
                value={watch('projectId')}
                onValueChange={(v) => setValue('projectId', v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите..." />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: p.color }}
                        />
                        {p.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.projectId && (
                <p className="text-xs text-destructive">{errors.projectId.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Статус</Label>
              <Select value={watch('status')} onValueChange={(v) => setValue('status', v as FormValues['status'])}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">Новое</SelectItem>
                  <SelectItem value="in_progress">В работе</SelectItem>
                  <SelectItem value="waiting">Ждёт решения</SelectItem>
                  <SelectItem value="paused">На паузе</SelectItem>
                  <SelectItem value="done">Завершено</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Priority */}
          <div className="space-y-1.5">
            <Label>Приоритет</Label>
            <Select value={watch('priority')} onValueChange={(v) => setValue('priority', v as FormValues['priority'])}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Низкий</SelectItem>
                <SelectItem value="medium">Средний</SelectItem>
                <SelectItem value="high">Высокий</SelectItem>
                <SelectItem value="critical">Критический</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Due date */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Checkbox
                id="hasDueDate"
                checked={hasDueDate}
                onCheckedChange={(v) => setValue('hasDueDate', !!v)}
              />
              <Label htmlFor="hasDueDate" className="cursor-pointer font-normal">
                Есть срок выполнения
              </Label>
            </div>
            {hasDueDate && (
              <Input type="date" {...register('dueDate')} className="mt-1" />
            )}
          </div>

          <Separator />

          {/* Flags */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Метки</Label>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isFocusToday"
                  checked={watch('isFocusToday')}
                  onCheckedChange={(v) => setValue('isFocusToday', !!v)}
                />
                <Label htmlFor="isFocusToday" className="cursor-pointer font-normal">
                  ⚡ Фокус на сегодня
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isPinned"
                  checked={watch('isPinned')}
                  onCheckedChange={(v) => setValue('isPinned', !!v)}
                />
                <Label htmlFor="isPinned" className="cursor-pointer font-normal">
                  📌 Важно не потерять
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="isWaiting"
                  checked={watch('isWaiting')}
                  onCheckedChange={(v) => setValue('isWaiting', !!v)}
                />
                <Label htmlFor="isWaiting" className="cursor-pointer font-normal">
                  ⏳ Ждёт решения
                </Label>
              </div>
            </div>
          </div>

          {/* Comment */}
          <div className="space-y-1.5">
            <Label htmlFor="comment">Заметка / комментарий</Label>
            <Textarea
              id="comment"
              placeholder="Дополнительные заметки..."
              rows={2}
              {...register('comment')}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Отмена
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Сохранение...' : isEdit ? 'Сохранить' : 'Создать'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
