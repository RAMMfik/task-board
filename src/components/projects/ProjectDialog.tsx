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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PROJECT_COLORS } from '@/lib/utils'
import { type Project } from '@/types'
import { cn } from '@/lib/utils'

const schema = z.object({
  name: z.string().min(1, 'Введите название'),
  description: z.string().optional(),
  type: z.enum(['work', 'personal']),
  status: z.enum(['active', 'paused', 'done', 'archived']),
  color: z.string().min(1),
})

type FormValues = z.infer<typeof schema>

interface ProjectDialogProps {
  open: boolean
  onClose: () => void
  project?: Project | null
  onSaved: () => void
}

export function ProjectDialog({ open, onClose, project, onSaved }: ProjectDialogProps) {
  const isEdit = !!project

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
      name: '',
      description: '',
      type: 'work',
      status: 'active',
      color: '#6366f1',
    },
  })

  useEffect(() => {
    if (project) {
      reset({
        name: project.name,
        description: project.description ?? '',
        type: project.type as 'work' | 'personal',
        status: project.status as 'active' | 'paused' | 'done' | 'archived',
        color: project.color,
      })
    } else {
      reset({ name: '', description: '', type: 'work', status: 'active', color: '#6366f1' })
    }
  }, [project, reset, open])

  const selectedColor = watch('color')

  const onSubmit = async (values: FormValues) => {
    const url = isEdit ? `/api/projects/${project!.id}` : '/api/projects'
    const method = isEdit ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, description: values.description || null }),
    })

    if (!res.ok) {
      toast.error('Ошибка при сохранении проекта')
      return
    }

    toast.success(isEdit ? 'Проект обновлён' : 'Проект создан')
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Редактировать проект' : 'Новый проект'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="name">Название *</Label>
            <Input id="name" placeholder="Название проекта" {...register('name')} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Описание</Label>
            <Textarea
              id="description"
              placeholder="О чём этот проект?"
              rows={2}
              {...register('description')}
            />
          </div>

          {/* Type + Status */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Тип</Label>
              <Select
                value={watch('type')}
                onValueChange={(v) => setValue('type', v as 'work' | 'personal')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="work">💼 Работа</SelectItem>
                  <SelectItem value="personal">🏠 Личное</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Статус</Label>
              <Select
                value={watch('status')}
                onValueChange={(v) => setValue('status', v as FormValues['status'])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Активный</SelectItem>
                  <SelectItem value="paused">На паузе</SelectItem>
                  <SelectItem value="done">Завершён</SelectItem>
                  <SelectItem value="archived">Архив</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Color picker */}
          <div className="space-y-2">
            <Label>Цвет</Label>
            <div className="flex flex-wrap gap-2">
              {PROJECT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  onClick={() => setValue('color', c.value)}
                  className={cn(
                    'h-7 w-7 rounded-full transition-transform hover:scale-110',
                    selectedColor === c.value && 'ring-2 ring-offset-2 ring-foreground scale-110'
                  )}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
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
