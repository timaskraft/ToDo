const testDb = global.testDb;

// Функция для очистки всех таблиц
const cleanup = async () => {
  if (testDb) {
    try {
      // Отключаем проверку внешних ключей
      await testDb.raw('PRAGMA foreign_keys = OFF');
      
      // Очищаем таблицы
      await testDb('todos').del();
      await testDb('users').del();
      
      // Включаем проверку внешних ключей обратно
      await testDb.raw('PRAGMA foreign_keys = ON');
    } catch (error) {
      console.error('Ошибка при очистке БД:', error);
    }
  }
};

module.exports = { cleanup };
