const knex = require('knex');
const config = require('../config/knexfile');

const environment = process.env.NODE_ENV || 'development';
const dbConfig = config[environment];

const db = knex(dbConfig);

// Проверка подключения к БД
db.raw('SELECT 1')
  .then(() => {
    console.log('✅ Подключение к базе данных установлено');
  })
  .catch((err) => {
    console.error('❌ Ошибка подключения к базе данных:', err.message);
    process.exit(1);
  });

module.exports = db;
