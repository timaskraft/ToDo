const knex = require('knex');
const config = require('../config/knexfile');

// Устанавливаем NODE_ENV для тестов
process.env.NODE_ENV = 'test';

// Создаем тестовую БД
const testDb = knex(config.test);

// Глобальная настройка для тестов
beforeAll(async () => {
  // Запускаем миграции
  await testDb.migrate.latest();
  
  // Запускаем seeds
  await testDb.seed.run();
});

// Настройка для интеграционных тестов
beforeEach(async () => {
  // Очищаем таблицы перед каждым тестом
  await testDb('todos').del();
  await testDb('users').del();
});

// Очистка после каждого теста
afterEach(async () => {
  // Очищаем таблицы в обратном порядке из-за внешних ключей
  await testDb('todos').del();
  await testDb('users').del();
});

// Закрытие соединения после всех тестов
afterAll(async () => {
  await testDb.destroy();
});

// Экспортируем тестовую БД для использования в тестах
global.testDb = testDb;
