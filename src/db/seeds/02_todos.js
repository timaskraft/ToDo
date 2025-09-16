exports.seed = async function(knex) {
  // Очищаем таблицу
  await knex('todos').del();
  
  // Вставляем тестовые задачи
  await knex('todos').insert([
    {
      id: 1,
      user_id: 1,
      title: 'Изучить Node.js',
      description: 'Изучить основы Node.js и Express',
      completed: true
    },
    {
      id: 2,
      user_id: 1,
      title: 'Создать TODO API',
      description: 'Создать REST API для управления задачами',
      completed: false
    },
    {
      id: 3,
      user_id: 2,
      title: 'Написать тесты',
      description: 'Покрыть код тестами',
      completed: false
    },
    {
      id: 4,
      user_id: 2,
      title: 'Документация',
      description: 'Написать документацию для API',
      completed: false
    }
  ]);
};
