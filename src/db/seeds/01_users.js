const bcrypt = require('bcryptjs');

exports.seed = async function(knex) {
  // Очищаем таблицу
  await knex('users').del();
  
  // Хешируем пароли
  const passwordHash = await bcrypt.hash('password123', 10);
  
  // Вставляем тестовых пользователей
  await knex('users').insert([
    {
      id: 1,
      email: 'admin@example.com',
      password_hash: passwordHash,
      name: 'Администратор'
    },
    {
      id: 2,
      email: 'user@example.com',
      password_hash: passwordHash,
      name: 'Пользователь'
    }
  ]);
};
