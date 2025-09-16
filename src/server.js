const app = require('./app');
const config = require('./config/env');
const logger = require('./utils/logger');

// Обработка необработанных исключений
process.on('uncaughtException', (err) => {
  logger.error('Необработанное исключение:', err);
  process.exit(1);
});

// Обработка необработанных отклонений Promise
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Необработанное отклонение Promise:', {
    reason: reason.message,
    stack: reason.stack,
    promise
  });
  process.exit(1);
});

// Обработка сигнала завершения
process.on('SIGTERM', () => {
  logger.info('Получен сигнал SIGTERM. Завершение работы сервера...');
  process.exit(0);
});

// Обработка сигнала прерывания
process.on('SIGINT', () => {
  logger.info('Получен сигнал SIGINT. Завершение работы сервера...');
  process.exit(0);
});

// Запуск сервера
const server = app.listen(config.port, () => {
  logger.info(`🚀 Сервер запущен на порту ${config.port}`);
  logger.info(`🌍 Окружение: ${config.nodeEnv}`);
  logger.info(`📊 API доступно по адресу: http://localhost:${config.port}`);
  logger.info(`🔍 Проверка здоровья: http://localhost:${config.port}/health`);
});

// Обработка ошибок сервера
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    logger.error(`Порт ${config.port} уже используется`);
  } else {
    logger.error('Ошибка сервера:', err);
  }
  process.exit(1);
});

module.exports = server;
