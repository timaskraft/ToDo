const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./config/env');
const logger = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');
const { swaggerUi, specs } = require('./config/swagger');

// Импорт маршрутов
const userRoutes = require('./modules/users/user.routes');
const todoRoutes = require('./modules/todos/todo.routes');

const app = express();

// Безопасность
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.ALLOWED_ORIGINS?.split(',') 
    : true,
  credentials: true
}));

// Ограничение скорости запросов
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // максимум 100 запросов с одного IP
  message: {
    status: 'error',
    message: 'Слишком много запросов с этого IP, попробуйте позже'
  }
});
app.use(limiter);

// Парсинг JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Логирование запросов
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

// Маршруты API
app.use('/api/v1/auth', userRoutes);
app.use('/api/v1/todos', todoRoutes);

// Swagger документация
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'TODO Service API Documentation'
}));

/**
 * @swagger
 * /:
 *   get:
 *     summary: Информация о сервисе
 *     tags: [General]
 *     responses:
 *       200:
 *         description: Информация о API сервиса
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 message:
 *                   type: string
 *                   example: "TODO Service API"
 *                 version:
 *                   type: string
 *                   example: "1.0.0"
 *                 endpoints:
 *                   type: object
 *                   properties:
 *                     auth:
 *                       type: string
 *                       example: "/api/v1/auth"
 *                     todos:
 *                       type: string
 *                       example: "/api/v1/todos"
 *                     docs:
 *                       type: string
 *                       example: "/api-docs"
 *                 documentation:
 *                   type: object
 *                   properties:
 *                     swagger:
 *                       type: string
 *                       example: "/api-docs"
 *                     description:
 *                       type: string
 *                       example: "Интерактивная документация API доступна по ссылке выше"
 */
// Корневой маршрут
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'TODO Service API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      todos: '/api/v1/todos',
      docs: '/api-docs'
    },
    documentation: {
      swagger: '/api-docs',
      description: 'Интерактивная документация API доступна по ссылке выше'
    }
  });
});

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Проверка здоровья сервиса
 *     tags: [General]
 *     responses:
 *       200:
 *         description: Сервис работает нормально
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 message:
 *                   type: string
 *                   example: "Service is healthy"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2025-09-16T10:30:00.000Z"
 *                 uptime:
 *                   type: number
 *                   example: 3600.5
 */
// Маршрут для проверки здоровья сервиса
app.get('/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'Service is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Обработка несуществующих маршрутов
app.all('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Маршрут ${req.originalUrl} не найден`
  });
});

// Глобальный обработчик ошибок
app.use(errorHandler);

module.exports = app;
