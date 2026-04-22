import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const now = Date.now()
const daysAgo = (d: number) => new Date(now - d * 24 * 60 * 60 * 1000)
const daysFromNow = (d: number) => new Date(now + d * 24 * 60 * 60 * 1000)

async function main() {
  await prisma.task.deleteMany()
  await prisma.project.deleteMany()

  const clientProject = await prisma.project.create({
    data: {
      name: 'Редизайн сайта клиента',
      description:
        'Полный редизайн корпоративного сайта. Нужно согласовать макеты и дать обратную связь по прототипам.',
      type: 'work',
      status: 'active',
      color: '#6366f1',
      lastActivityAt: daysAgo(2),
    },
  })

  const docsProject = await prisma.project.create({
    data: {
      name: 'Внутренняя документация',
      description: 'Написать документацию по процессам для команды.',
      type: 'work',
      status: 'active',
      color: '#3b82f6',
      lastActivityAt: daysAgo(10),
    },
  })

  const gymProject = await prisma.project.create({
    data: {
      name: 'Спортзал и здоровье',
      description: 'Режим тренировок, питание и восстановление.',
      type: 'personal',
      status: 'active',
      color: '#10b981',
      lastActivityAt: daysAgo(1),
    },
  })

  const tsProject = await prisma.project.create({
    data: {
      name: 'Учёба: TypeScript Deep Dive',
      description: 'Изучение продвинутых паттернов TypeScript.',
      type: 'personal',
      status: 'paused',
      color: '#f59e0b',
      lastActivityAt: daysAgo(15),
    },
  })

  const startupProject = await prisma.project.create({
    data: {
      name: 'Идеи для стартапа',
      description: 'Список идей и гипотез для нового проекта. Надо проверить.',
      type: 'work',
      status: 'active',
      color: '#8b5cf6',
      lastActivityAt: daysAgo(5),
    },
  })

  const financeProject = await prisma.project.create({
    data: {
      name: 'Личные финансы',
      description: 'Бюджет, инвестиции, налоги.',
      type: 'personal',
      status: 'active',
      color: '#14b8a6',
      lastActivityAt: daysAgo(3),
    },
  })

  // Tasks for clientProject
  await prisma.task.createMany({
    data: [
      {
        projectId: clientProject.id,
        title: 'Согласовать главную страницу',
        description: 'Клиент должен дать обратную связь по макету главной страницы.',
        status: 'waiting',
        priority: 'high',
        hasDueDate: true,
        dueDate: daysFromNow(3),
        isWaiting: true,
        isPinned: true,
        lastActivityAt: daysAgo(2),
      },
      {
        projectId: clientProject.id,
        title: 'Адаптивная версия для мобильных',
        description: 'Доработать мобильную версию всех основных страниц.',
        status: 'in_progress',
        priority: 'medium',
        hasDueDate: true,
        dueDate: daysFromNow(7),
        lastActivityAt: daysAgo(1),
      },
      {
        projectId: clientProject.id,
        title: 'Написать технический бриф',
        description: 'Собрать все требования и зафиксировать в документе.',
        status: 'new',
        priority: 'low',
        hasDueDate: false,
        lastActivityAt: daysAgo(11),
      },
      {
        projectId: clientProject.id,
        title: 'Передать финальные ассеты',
        description: 'Собрать все иконки, шрифты и изображения.',
        status: 'new',
        priority: 'medium',
        hasDueDate: true,
        dueDate: daysFromNow(14),
        lastActivityAt: daysAgo(4),
      },
    ],
  })

  // Tasks for docsProject
  await prisma.task.createMany({
    data: [
      {
        projectId: docsProject.id,
        title: 'Описать процесс онбординга',
        status: 'new',
        priority: 'medium',
        hasDueDate: false,
        lastActivityAt: daysAgo(10),
      },
      {
        projectId: docsProject.id,
        title: 'Нарисовать схему деплоя',
        description: 'Схема деплоя всех сервисов в одном документе.',
        status: 'in_progress',
        priority: 'high',
        hasDueDate: false,
        isPinned: true,
        lastActivityAt: daysAgo(12),
      },
      {
        projectId: docsProject.id,
        title: 'API-документация для нового модуля',
        status: 'new',
        priority: 'low',
        hasDueDate: false,
        lastActivityAt: daysAgo(9),
      },
    ],
  })

  // Tasks for gymProject
  await prisma.task.createMany({
    data: [
      {
        projectId: gymProject.id,
        title: 'Составить план питания на неделю',
        status: 'in_progress',
        priority: 'medium',
        hasDueDate: true,
        dueDate: daysFromNow(2),
        isFocusToday: true,
        lastActivityAt: daysAgo(1),
      },
      {
        projectId: gymProject.id,
        title: 'Записаться к врачу на осмотр',
        status: 'new',
        priority: 'high',
        hasDueDate: false,
        isPinned: true,
        lastActivityAt: daysAgo(3),
      },
      {
        projectId: gymProject.id,
        title: 'Купить новые кроссовки для зала',
        status: 'new',
        priority: 'low',
        hasDueDate: false,
        lastActivityAt: daysAgo(6),
      },
    ],
  })

  // Tasks for tsProject (paused + stale)
  await prisma.task.createMany({
    data: [
      {
        projectId: tsProject.id,
        title: 'Пройти раздел Generics',
        status: 'paused',
        priority: 'low',
        hasDueDate: false,
        lastActivityAt: daysAgo(15),
      },
      {
        projectId: tsProject.id,
        title: 'Практика: переписать утилиты с полными типами',
        status: 'new',
        priority: 'low',
        hasDueDate: false,
        lastActivityAt: daysAgo(15),
      },
    ],
  })

  // Tasks for startupProject
  await prisma.task.createMany({
    data: [
      {
        projectId: startupProject.id,
        title: 'Изучить конкурентов в нише',
        status: 'new',
        priority: 'medium',
        hasDueDate: false,
        lastActivityAt: daysAgo(5),
      },
      {
        projectId: startupProject.id,
        title: 'Написать landing page концепт',
        status: 'new',
        priority: 'low',
        hasDueDate: false,
        lastActivityAt: daysAgo(7),
      },
      {
        projectId: startupProject.id,
        title: 'Поговорить с потенциальными пользователями',
        description: 'Провести хотя бы 5 коротких интервью. Это ключевое.',
        status: 'new',
        priority: 'critical',
        hasDueDate: false,
        isPinned: true,
        isFocusToday: true,
        lastActivityAt: daysAgo(8),
      },
    ],
  })

  // Tasks for financeProject
  await prisma.task.createMany({
    data: [
      {
        projectId: financeProject.id,
        title: 'Подать декларацию',
        status: 'waiting',
        priority: 'critical',
        hasDueDate: true,
        dueDate: daysFromNow(10),
        isWaiting: true,
        isPinned: true,
        lastActivityAt: daysAgo(3),
      },
      {
        projectId: financeProject.id,
        title: 'Пересмотреть портфель инвестиций',
        status: 'new',
        priority: 'medium',
        hasDueDate: false,
        lastActivityAt: daysAgo(8),
      },
      {
        projectId: financeProject.id,
        title: 'Настроить автоплатежи',
        status: 'done',
        priority: 'low',
        hasDueDate: false,
        lastActivityAt: daysAgo(2),
      },
    ],
  })

  console.log('✅ Seed выполнен успешно!')
  console.log(`Создано 6 проектов и ${6 + 4 + 3 + 2 + 3 + 3} задач.`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
