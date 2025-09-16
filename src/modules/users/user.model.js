const db = require('../../db/knex');

const UserModel = {
  // Получить пользователя по ID
  async getById(id) {
    return db('users')
      .select('id', 'email', 'name', 'created_at', 'updated_at')
      .where({ id })
      .first();
  },

  // Получить пользователя по email
  async getByEmail(email) {
    return db('users')
      .where({ email })
      .first();
  },

  // Получить пользователя по email с паролем (для аутентификации)
  async getByEmailWithPassword(email) {
    return db('users')
      .where({ email })
      .first();
  },

  // Создать нового пользователя
  async create(userData) {
    const [user] = await db('users')
      .insert(userData)
      .returning(['id', 'email', 'name', 'created_at', 'updated_at']);
    
    return user;
  },

  // Обновить пользователя
  async update(id, userData) {
    const [user] = await db('users')
      .where({ id })
      .update({
        ...userData,
        updated_at: db.fn.now()
      })
      .returning(['id', 'email', 'name', 'created_at', 'updated_at']);
    
    return user;
  },

  // Удалить пользователя
  async delete(id) {
    return db('users')
      .where({ id })
      .del();
  },

  // Проверить существование пользователя
  async exists(id) {
    const result = await db('users')
      .where({ id })
      .count('* as count')
      .first();
    
    return parseInt(result.count) > 0;
  },

  // Проверить существование email
  async emailExists(email) {
    const result = await db('users')
      .where({ email })
      .count('* as count')
      .first();
    
    return parseInt(result.count) > 0;
  }
};

module.exports = UserModel;
