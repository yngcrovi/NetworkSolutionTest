# NetworkSolutionTest

Fullstack-приложение для управления внутренними задачами (task manager).  
Стек: FastAPI + React + SQLite + Docker.

---

## Запуск

```bash
docker compose up -d
```

| Сервис | URL |
|---|---|
| Frontend | http://localhost:5174 |
| Backend  | http://localhost:8000 |
| Admin    | `admin` / `admin` |

Остановка:

```bash
docker compose down
# С удалением БД:
docker compose down -v
```

---

## Структура

```
backend/
├── main.py                    # точка входа FastAPI
├── db/
│   ├── config/                # engine, session, settings
│   ├── model/                 # SQLAlchemy ORM (Task, User)
│   └── service/               # бизнес-логика и CRUD
├── route/                     # FastAPI routers (только HTTP)
├── schemas/                   # Pydantic схемы
└── exceptions/                # кастомные исключения

frontend/
├── src/
│   ├── app/                   # корневой компонент
│   ├── pages/                 # единственная страница
│   ├── widgets/               # TaskTable, TaskFilters, TaskForm, AuthModal
│   ├── shared/api/            # fetch-клиент + API вызовы
│   ├── shared/ui/             # Button, Input, Modal, Spinner, Pagination
│   ├── hooks/                 # useDebounce
│   └── types/                 # TypeScript типы
├── Dockerfile                 # multi-stage (build → nginx)
└── nginx.conf                 # прокси /api → backend
```

---

## API

| Метод | Путь | Аутентификация | Описание |
|---|---|---|---|
| POST   | `/auth/login`       | нет      | Вход админа |
| GET    | `/tasks`            | нет      | Список задач (с фильтрами, поиском, сортировкой, пагинацией) |
| POST   | `/tasks`            | admin    | Создать задачу |
| PATCH  | `/tasks/{id}/status`| admin    | Обновить статус |
| DELETE | `/tasks/{id}`       | admin    | Удалить задачу |

Параметры `GET /tasks`: `status`, `priority`, `search`, `sort_by` (created_at/priority), `sort_order` (asc/desc), `page`.

---

## Бизнес-правила

- Задачи со статусом `done` нельзя редактировать, удалять или переводить в другой статус
- Удалять задачи может только admin (`admin` / `admin`)
- Все timestamp'ы в UTC
- Фильтрация, поиск, сортировка и пагинация — на бэкенде

---

## Разработка (без Docker)

```bash
# Backend
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# Frontend
cd frontend
npm run dev
# → http://localhost:5174/ (прокси /api → localhost:8000)
```
