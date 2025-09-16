const db = require('../../db/knex');

const TodoModel = {
  // Получить все задачи пользователя
  async getAllByUser(userId, filters = {}) {
    let query = db('todos')
      .where({ user_id: userId })
      .orderBy('created_at', 'desc');

    // Фильтрация по статусу
    if (filters.completed !== undefined) {
      query = query.where('completed', filters.completed);
    }

    // Поиск по заголовку
    if (filters.search) {
      query = query.where(function() {
        this.where('title', 'ilike', `%${filters.search}%`)
            .orWhere('description', 'ilike', `%${filters.search}%`);
      });
    }

    // Фильтрация по дате
    if (filters.due_date_from) {
      query = query.where('due_date', '>=', filters.due_date_from);
    }
    if (filters.due_date_to) {
      query = query.where('due_date', '<=', filters.due_date_to);
    }

    return query;
  },

  // Получить задачу по ID
  async getById(id) {
    return db('todos')
      .where({ id })
      .first();
  },

  // Получить задачу пользователя по ID
  async getByIdAndUser(id, userId) {
    return db('todos')
      .where({ id, user_id: userId })
      .first();
  },

  // Создать новую задачу
  async create(todoData) {
    const [todo] = await db('todos')
      .insert(todoData)
      .returning('*');
    
    return todo;
  },

  // Обновить задачу
  async update(id, todoData) {
    const [todo] = await db('todos')
      .where({ id })
      .update({
        ...todoData,
        updated_at: db.fn.now()
      })
      .returning('*');
    
    return todo;
  },

  // Обновить задачу пользователя
  async updateByUser(id, userId, todoData) {
    const [todo] = await db('todos')
      .where({ id, user_id: userId })
      .update({
        ...todoData,
        updated_at: db.fn.now()
      })
      .returning('*');
    
    return todo;
  },

  // Удалить задачу
  async delete(id) {
    return db('todos')
      .where({ id })
      .del();
  },

  // Удалить задачу пользователя
  async deleteByUser(id, userId) {
    return db('todos')
      .where({ id, user_id: userId })
      .del();
  },

  // Отметить задачу как выполненную
  async complete(id, userId) {
    const [todo] = await db('todos')
      .where({ id, user_id: userId })
      .update({ 
        completed: true,
        updated_at: db.fn.now()
      })
      .returning('*');
    
    return todo;
  },

  // Отметить задачу как невыполненную
  async uncomplete(id, userId) {
    const [todo] = await db('todos')
      .where({ id, user_id: userId })
      .update({ 
        completed: false,
        updated_at: db.fn.now()
      })
      .returning('*');
    
    return todo;
  },

  // Получить статистику задач пользователя
  async getStats(userId) {
    const stats = await db('todos')
      .where({ user_id: userId })
      .select(
        db.raw('COUNT(*) as total'),
        db.raw('COUNT(CASE WHEN completed = true THEN 1 END) as completed'),
        db.raw('COUNT(CASE WHEN completed = false THEN 1 END) as pending'),
        db.raw('COUNT(CASE WHEN due_date < NOW() AND completed = false THEN 1 END) as overdue')
      )
      .first();

    return {
      total: parseInt(stats.total),
      completed: parseInt(stats.completed),
      pending: parseInt(stats.pending),
      overdue: parseInt(stats.overdue)
    };
  },

  // Проверить существование задачи
  async exists(id) {
    const result = await db('todos')
      .where({ id })
      .count('* as count')
      .first();
    
    return parseInt(result.count) > 0;
  },

  // Проверить принадлежность задачи пользователю
  async belongsToUser(id, userId) {
    const result = await db('todos')
      .where({ id, user_id: userId })
      .count('* as count')
      .first();
    
    return parseInt(result.count) > 0;
  }
};

module.exports = TodoModel;
