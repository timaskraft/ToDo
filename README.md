# TODO Service API

Модульный и тестируемый REST API для управления задачами, построенный на Express.js и Knex.js с чистой архитектурой.

## 🏗️ Архитектура

Проект следует принципам Clean Architecture с четким разделением слоев:

```
┌─────────────────┐
│   Routes        │ ← HTTP маршрутизация
├─────────────────┤
│   Controllers   │ ← HTTP обработчики
├─────────────────┤
│   Services      │ ← Бизнес-логика
├─────────────────┤
│   Models        │ ← Работа с БД
└─────────────────┘
```

## 📁 Структура проекта

```
todo-service/
├── src/
│   ├── app.js                    # Инициализация Express
│   ├── server.js                 # Точка входа
│   │
│   ├── config/                   # Конфигурация
│   │   ├── knexfile.js          # Настройки Knex
│   │   └── env.js               # Переменные окружения
│   │
│   ├── db/                       # База данных
│   │   ├── knex.js              # Подключение к БД
│   │   ├── migrations/          # Миграции
│   │   └── seeds/               # Тестовые данные
│   │
│   ├── modules/                  # Доменные модули
│   │   ├── users/               # Модуль пользователей
│   │   │   ├── user.model.js
│   │   │   ├── user.service.js
│   │   │   ├── user.controller.js
│   │   │   ├── user.routes.js
│   │   │   └── __tests__/
│   │   │
│   │   └── todos/               # Модуль задач
│   │       ├── todo.model.js
│   │       ├── todo.service.js
│   │       ├── todo.controller.js
│   │       ├── todo.routes.js
│   │       └── __tests__/
│   │
│   ├── middleware/               # Middleware
│   │   ├── errorHandler.js      # Обработка ошибок
│   │   ├── auth.js              # Аутентификация
│   │   └── validation.js        # Валидация данных
│   │
│   ├── utils/                    # Утилиты
│   │   └── logger.js            # Логирование
│   │
│   └── tests/                    # Тесты
│       ├── setup.js             # Настройка тестов
│       ├── teardown.js          # Очистка после тестов
│       └── integration/         # Интеграционные тесты
│
├── .env.example                  # Пример переменных окружения
├── package.json
├── jest.config.js               # Конфигурация Jest
└── README.md
```

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
npm install
```

### 2. Настройка окружения

Скопируйте файл с переменными окружения:

```bash
cp .env.example .env
```

Отредактируйте `.env` файл:

```env
NODE_ENV=development
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=todo_service
DB_USER=postgres
DB_PASSWORD=password

JWT_SECRET=your-super-secret-jwt-key-here
LOG_LEVEL=info
```

### 3. Настройка базы данных

```bash
# Запуск миграций
npm run migrate

# Заполнение тестовыми данными
npm run seed
```

### 4. Запуск приложения

```bash
# Режим разработки
npm run dev

# Продакшн
npm start
```

## 🧪 Тестирование

### Запуск всех тестов

```bash
npm test
```

### Запуск тестов в режиме наблюдения

```bash
npm run test:watch
```

### Генерация отчета о покрытии

```bash
npm run test:coverage
```

### Типы тестов

- **Юнит-тесты**: Тестируют отдельные сервисы с моками
- **Интеграционные тесты**: Тестируют API endpoints с реальной БД
- **E2E тесты**: Полное тестирование с SQLite in-memory

## 📚 API Документация

### Аутентификация

Все защищенные маршруты требуют JWT токен в заголовке:

```
Authorization: Bearer <your-jwt-token>
```

### Пользователи

#### POST /api/v1/auth/register
Регистрация нового пользователя

**Тело запроса:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name"
}
```

**Ответ:**
```json
{
  "status": "success",
  "message": "Пользователь успешно зарегистрирован",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "User Name",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    },
    "token": "jwt-token-here"
  }
}
```

#### POST /api/v1/auth/login
Вход в систему

**Тело запроса:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET /api/v1/auth/profile
Получить профиль пользователя (требует аутентификации)

#### PATCH /api/v1/auth/profile
Обновить профиль пользователя (требует аутентификации)

#### DELETE /api/v1/auth/profile
Удалить пользователя (требует аутентификации)

### Задачи

#### GET /api/v1/todos
Получить список задач пользователя (требует аутентификации)

**Параметры запроса:**
- `completed` (boolean) - фильтр по статусу
- `search` (string) - поиск по заголовку и описанию
- `due_date_from` (date) - фильтр по дате (от)
- `due_date_to` (date) - фильтр по дате (до)

**Пример:**
```
GET /api/v1/todos?completed=false&search=важное
```

#### GET /api/v1/todos/:id
Получить задачу по ID (требует аутентификации)

#### POST /api/v1/todos
Создать новую задачу (требует аутентификации)

**Тело запроса:**
```json
{
  "title": "Новая задача",
  "description": "Описание задачи",
  "due_date": "2024-12-31T23:59:59.000Z"
}
```

#### PATCH /api/v1/todos/:id
Обновить задачу (требует аутентификации)

**Тело запроса:**
```json
{
  "title": "Обновленная задача",
  "completed": true,
  "due_date": "2024-12-31T23:59:59.000Z"
}
```

#### DELETE /api/v1/todos/:id
Удалить задачу (требует аутентификации)

#### PATCH /api/v1/todos/:id/complete
Отметить задачу как выполненную (требует аутентификации)

#### PATCH /api/v1/todos/:id/uncomplete
Отметить задачу как невыполненную (требует аутентификации)

#### GET /api/v1/todos/stats
Получить статистику задач (требует аутентификации)

**Ответ:**
```json
{
  "status": "success",
  "data": {
    "stats": {
      "total": 10,
      "completed": 7,
      "pending": 3,
      "overdue": 1
    }
  }
}
```

## 🔧 Управление базой данных

### Миграции

```bash
# Создать новую миграцию
npx knex migrate:make migration_name

# Запустить миграции
npm run migrate

# Откатить последнюю миграцию
npm run migrate:rollback

# Откатить все миграции
npx knex migrate:rollback --all
```

### Seeds

```bash
# Запустить seeds
npm run seed

# Сбросить БД и пересоздать
npm run db:reset
```

## 🛡️ Безопасность

- **Helmet.js** - защита HTTP заголовков
- **CORS** - настройка кросс-доменных запросов
- **Rate Limiting** - ограничение скорости запросов
- **JWT** - аутентификация и авторизация
- **bcryptjs** - хеширование паролей
- **Joi** - валидация входных данных

## 📊 Мониторинг

### Логирование

Приложение использует структурированное логирование с уровнями:
- `error` - ошибки
- `warn` - предупреждения
- `info` - информационные сообщения
- `debug` - отладочная информация

### Проверка здоровья

```
GET /health
```

Возвращает статус сервиса и время работы.

## 🚀 Развертывание

### Переменные окружения для продакшна

```env
NODE_ENV=production
PORT=3000

DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=todo_service_prod
DB_USER=your-db-user
DB_PASSWORD=your-secure-password

JWT_SECRET=your-very-secure-jwt-secret
LOG_LEVEL=warn
```

### Docker (опционально)

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

## 🤝 Разработка

### Добавление нового модуля

1. Создайте папку модуля в `src/modules/`
2. Создайте файлы: `model.js`, `service.js`, `controller.js`, `routes.js`
3. Добавьте тесты в папку `__tests__/`
4. Подключите маршруты в `app.js`

### Соглашения по коду

- Используйте `async/await` вместо колбэков
- Обрабатывайте ошибки с помощью `AppError`
- Валидируйте входные данные с помощью Joi
- Пишите тесты для всех публичных методов
- Используйте осмысленные имена переменных и функций

## 📚 Документация API

### Swagger UI
Интерактивная документация API доступна по адресу: **http://localhost:3000/api-docs**

### Основные endpoints
- **API Info**: `GET /` - информация о сервисе
- **Health Check**: `GET /health` - проверка состояния сервиса
- **Документация**: `GET /api-docs` - Swagger UI

### Аутентификация
- **Регистрация**: `POST /api/v1/auth/register`
- **Вход**: `POST /api/v1/auth/login`
- **Профиль**: `GET /api/v1/auth/profile`

### Управление задачами
- **Список задач**: `GET /api/v1/todos`
- **Создать задачу**: `POST /api/v1/todos`
- **Получить задачу**: `GET /api/v1/todos/:id`
- **Обновить задачу**: `PUT /api/v1/todos/:id`
- **Завершить задачу**: `PATCH /api/v1/todos/:id/complete`
- **Удалить задачу**: `DELETE /api/v1/todos/:id`

## 📝 Лицензия

MIT License

## 🆘 Поддержка

При возникновении проблем:

1. Проверьте логи приложения
2. Убедитесь, что все переменные окружения настроены
3. Проверьте подключение к базе данных
4. Запустите тесты для диагностики

---

**Создано с ❤️ для изучения чистой архитектуры и тестирования в Node.js**
