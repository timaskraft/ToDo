const TodoModel = require('./todo.model');
const { AppError } = require('../../middleware/errorHandler');

const TodoService = {
  // Получить список задач пользователя
  async listTodos(userId, filters = {}) {
    const todos = await TodoModel.getAllByUser(userId, filters);
    return todos;
  },

  // Получить задачу по ID
  async getTodoById(id, userId) {
    const todo = await TodoModel.getByIdAndUser(id, userId);
    if (!todo) {
      throw new AppError('Задача не найдена', 404);
    }
    return todo;
  },

  // Создать новую задачу
  async createTodo(userId, todoData) {
    const { title, description, due_date } = todoData;

    // Валидация обязательных полей
    if (!title || title.trim().length === 0) {
      throw new AppError('Заголовок задачи обязателен', 400);
    }

    // Проверка длины заголовка
    if (title.length > 255) {
      throw new AppError('Заголовок не должен превышать 255 символов', 400);
    }

    // Проверка длины описания
    if (description && description.length > 1000) {
      throw new AppError('Описание не должно превышать 1000 символов', 400);
    }

    // Валидация даты
    if (due_date) {
      const dueDate = new Date(due_date);
      const now = new Date();
      
      if (isNaN(dueDate.getTime())) {
        throw new AppError('Неверный формат даты', 400);
      }
      
      if (dueDate < now) {
        throw new AppError('Дата выполнения не может быть в прошлом', 400);
      }
    }

    const todo = await TodoModel.create({
      user_id: userId,
      title: title.trim(),
      description: description ? description.trim() : null,
      due_date: due_date || null
    });

    return todo;
  },

  // Обновить задачу
  async updateTodo(id, userId, updateData) {
    const { title, description, completed, due_date } = updateData;

    // Проверяем существование задачи
    const existingTodo = await TodoModel.getByIdAndUser(id, userId);
    if (!existingTodo) {
      throw new AppError('Задача не найдена', 404);
    }

    // Валидация заголовка
    if (title !== undefined) {
      if (!title || title.trim().length === 0) {
        throw new AppError('Заголовок задачи не может быть пустым', 400);
      }
      if (title.length > 255) {
        throw new AppError('Заголовок не должен превышать 255 символов', 400);
      }
    }

    // Валидация описания
    if (description !== undefined && description && description.length > 1000) {
      throw new AppError('Описание не должно превышать 1000 символов', 400);
    }

    // Валидация даты
    if (due_date !== undefined && due_date) {
      const dueDate = new Date(due_date);
      
      if (isNaN(dueDate.getTime())) {
        throw new AppError('Неверный формат даты', 400);
      }
    }

    const todo = await TodoModel.updateByUser(id, userId, {
      title: title ? title.trim() : undefined,
      description: description !== undefined ? (description ? description.trim() : null) : undefined,
      completed,
      due_date: due_date || null
    });

    return todo;
  },

  // Удалить задачу
  async deleteTodo(id, userId) {
    const todoExists = await TodoModel.belongsToUser(id, userId);
    if (!todoExists) {
      throw new AppError('Задача не найдена', 404);
    }

    await TodoModel.deleteByUser(id, userId);
    return { message: 'Задача успешно удалена' };
  },

  // Отметить задачу как выполненную
  async completeTodo(id, userId) {
    const todo = await TodoModel.complete(id, userId);
    if (!todo) {
      throw new AppError('Задача не найдена', 404);
    }
    return todo;
  },

  // Отметить задачу как невыполненную
  async uncompleteTodo(id, userId) {
    const todo = await TodoModel.uncomplete(id, userId);
    if (!todo) {
      throw new AppError('Задача не найдена', 404);
    }
    return todo;
  },

  // Получить статистику задач
  async getTodoStats(userId) {
    const stats = await TodoModel.getStats(userId);
    return stats;
  },

  // Поиск задач
  async searchTodos(userId, searchTerm, filters = {}) {
    if (!searchTerm || searchTerm.trim().length === 0) {
      throw new AppError('Поисковый запрос не может быть пустым', 400);
    }

    const searchFilters = {
      ...filters,
      search: searchTerm.trim()
    };

    const todos = await TodoModel.getAllByUser(userId, searchFilters);
    return todos;
  }
};

module.exports = TodoService;
