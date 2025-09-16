const TodoService = require('./todo.service');

const TodoController = {
  // Получить список задач
  async list(req, res, next) {
    try {
      const { completed, search, due_date_from, due_date_to } = req.query;
      
      const filters = {};
      
      // Парсим фильтры
      if (completed !== undefined) {
        filters.completed = completed === 'true';
      }
      
      if (due_date_from) {
        filters.due_date_from = due_date_from;
      }
      
      if (due_date_to) {
        filters.due_date_to = due_date_to;
      }

      let todos;
      
      if (search) {
        todos = await TodoService.searchTodos(req.user.id, search, filters);
      } else {
        todos = await TodoService.listTodos(req.user.id, filters);
      }

      res.json({
        status: 'success',
        data: { todos }
      });
    } catch (err) {
      next(err);
    }
  },

  // Получить задачу по ID
  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const todo = await TodoService.getTodoById(parseInt(id), req.user.id);
      
      res.json({
        status: 'success',
        data: { todo }
      });
    } catch (err) {
      next(err);
    }
  },

  // Создать новую задачу
  async create(req, res, next) {
    try {
      const todo = await TodoService.createTodo(req.user.id, req.body);
      
      res.status(201).json({
        status: 'success',
        message: 'Задача успешно создана',
        data: { todo }
      });
    } catch (err) {
      next(err);
    }
  },

  // Обновить задачу
  async update(req, res, next) {
    try {
      const { id } = req.params;
      const todo = await TodoService.updateTodo(parseInt(id), req.user.id, req.body);
      
      res.json({
        status: 'success',
        message: 'Задача успешно обновлена',
        data: { todo }
      });
    } catch (err) {
      next(err);
    }
  },

  // Удалить задачу
  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const result = await TodoService.deleteTodo(parseInt(id), req.user.id);
      
      res.json({
        status: 'success',
        message: result.message
      });
    } catch (err) {
      next(err);
    }
  },

  // Отметить задачу как выполненную
  async complete(req, res, next) {
    try {
      const { id } = req.params;
      const todo = await TodoService.completeTodo(parseInt(id), req.user.id);
      
      res.json({
        status: 'success',
        message: 'Задача отмечена как выполненная',
        data: { todo }
      });
    } catch (err) {
      next(err);
    }
  },

  // Отметить задачу как невыполненную
  async uncomplete(req, res, next) {
    try {
      const { id } = req.params;
      const todo = await TodoService.uncompleteTodo(parseInt(id), req.user.id);
      
      res.json({
        status: 'success',
        message: 'Задача отмечена как невыполненная',
        data: { todo }
      });
    } catch (err) {
      next(err);
    }
  },

  // Получить статистику задач
  async getStats(req, res, next) {
    try {
      const stats = await TodoService.getTodoStats(req.user.id);
      
      res.json({
        status: 'success',
        data: { stats }
      });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = TodoController;
