'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ProjectCard } from '@/components/projects/ProjectCard'
import { ProjectDialog } from '@/components/projects/ProjectDialog'
import { type Project } from '@/types'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<(Project & { _count?: { tasks: number } })[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)

  const load = useCallback(async () => {
    const params = new URLSearchParams()
    if (filterType !== 'all') params.set('type', filterType)
    if (filterStatus !== 'all') params.set('status', filterStatus)
    const res = await fetch(`/api/projects?${params}`)
    if (res.ok) {
      const data = await res.json()
      setProjects(data)
    }
    setLoading(false)
  }, [filterType, filterStatus])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить проект и все его задачи?')) return
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Проект удалён')
      load()
    } else {
      toast.error('Ошибка при удалении')
    }
  }

  const filtered = projects.filter((p) => {
    if (!search) return true
    return (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase())
    )
  })

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Проекты</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {projects.filter((p) => p.status === 'active').length} активных из {projects.length}
          </p>
        </div>
        <Button onClick={() => { setEditingProject(null); setDialogOpen(true) }}>
          <Plus className="mr-1.5 h-4 w-4" />
          Новый проект
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Поиск проектов..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>

        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="h-8 w-32 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все типы</SelectItem>
            <SelectItem value="work">💼 Работа</SelectItem>
            <SelectItem value="personal">🏠 Личное</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="h-8 w-36 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все статусы</SelectItem>
            <SelectItem value="active">Активные</SelectItem>
            <SelectItem value="paused">На паузе</SelectItem>
            <SelectItem value="done">Завершённые</SelectItem>
            <SelectItem value="archived">Архив</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium text-muted-foreground">Проекты не найдены</p>
          <p className="mt-1 text-sm text-muted-foreground/70">
            Создайте первый проект, чтобы начать отслеживать задачи
          </p>
          <Button className="mt-4" onClick={() => { setEditingProject(null); setDialogOpen(true) }}>
            <Plus className="mr-1.5 h-4 w-4" />
            Создать проект
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => {
            const openTaskCount = project.tasks?.filter((t: { status: string }) => t.status !== 'done').length ?? 0
            return (
              <ProjectCard
                key={project.id}
                project={project}
                openTaskCount={openTaskCount}
                onEdit={(p) => { setEditingProject(p); setDialogOpen(true) }}
                onDelete={handleDelete}
              />
            )
          })}
        </div>
      )}

      <ProjectDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditingProject(null) }}
        project={editingProject}
        onSaved={load}
      />
    </div>
  )
}
