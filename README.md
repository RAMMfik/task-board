# TaskBoard — Личная визуальная доска проектов

Локальное веб-приложение для отслеживания проектов и задач. Канбан-доска, дашборд, задачи без срока, зависшие задачи, drag-and-drop.

## Стек

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS + shadcn/ui**
- **Prisma + SQLite**
- **@dnd-kit** — drag-and-drop
- **react-hook-form + Zod** — формы и валидация
- **sonner** — уведомления

## Быстрый старт

```bash
# 1. Установить зависимости
npm install

# 2. Создать базу данных и применить миграцию
npm run db:migrate

# 3. Заполнить тестовыми данными
npm run db:seed

# 4. Запустить dev-сервер
npm run dev
```

Приложение будет доступно на http://localhost:3000

## Команды

| Команда | Описание |
|---------|----------|
| `npm run dev` | Запуск dev-сервера |
| `npm run build` | Сборка для продакшна |
| `npm run db:migrate` | Создать/обновить схему БД |
| `npm run db:seed` | Заполнить тестовыми данными |
| `npm run db:studio` | Открыть Prisma Studio (визуал БД) |
| `npm run db:reset` | Сбросить базу данных |

## Структура

```
src/
├── app/
│   ├── (main)/          # Страницы с сайдбаром
│   │   ├── page.tsx     # Дашборд
│   │   ├── board/       # Канбан доска
│   │   └── projects/    # Проекты
│   └── api/             # API routes
├── components/
│   ├── board/           # KanbanBoard, TaskCard
│   ├── dashboard/       # StatsRow, TaskBlock
│   ├── projects/        # ProjectCard, ProjectDialog
│   ├── tasks/           # TaskDialog
│   ├── layout/          # Sidebar
│   └── ui/              # shadcn UI примитивы
├── lib/
│   ├── prisma.ts        # Prisma клиент
│   └── utils.ts         # Утилиты, константы
└── types/               # TypeScript типы
```

## Возможности

- **Дашборд** — сводка по всем проектам и задачам
- **Фокус на сегодня** — задачи, отмеченные на сегодня
- **Без движения 7+ дней** — выделяет зависшие задачи
- **Без срока** — задачи без дедлайна (важно не потерять!)
- **Ждёт решения** — задачи, заблокированные внешним решением
- **Канбан доска** — drag-and-drop между колонками
- **Проекты** — work / personal, со своим цветом
- **Фильтры** — по типу, приоритету, проекту
- **Поиск** — быстрый поиск по задачам
