const TodoService = require('./todo.service');

/**
 * @swagger
 * components:
 *   schemas:
 *     TodoRequest:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         title:
 *           type: string
 *           description: Заголовок задачи
 *           example: "Купить молоко"
 *         description:
 *           type: string
 *           description: Описание задачи
 *           example: "Купить 2 литра молока в супермаркете"
 *         due_date:
 *           type: string
 *           format: date-time
 *           description: Дата выполнения
 *           example: "2025-09-20T18:00:00Z"
 *     TodoUpdateRequest:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *           description: Заголовок задачи
 *         description:
 *           type: string
 *           description: Описание задачи
 *         due_date:
 *           type: string
 *           format: date-time
 *           description: Дата выполнения
 *     TodoResponse:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           example: "success"
 *         data:
 *           type: object
 *           properties:
 *             todo:
 *               $ref: '#/components/schemas/Todo'
 *     TodosResponse:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           example: "success"
 *         data:
 *           type: object
 *           properties:
 *             todos:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Todo'
 */

const TodoController = {
  /**
   * @swagger
   * /api/v1/todos:
   *   get:
   *     summary: Получить список задач пользователя
   *     tags: [Todos]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: completed
   *         schema:
   *           type: boolean
   *         description: Фильтр по статусу выполнения
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *         description: Поиск по заголовку и описанию
   *       - in: query
   *         name: due_date_from
   *         schema:
   *           type: string
   *           format: date
   *         description: Фильтр по дате выполнения (от)
   *       - in: query
   *         name: due_date_to
   *         schema:
   *           type: string
   *           format: date
   *         description: Фильтр по дате выполнения (до)
   *     responses:
   *       200:
   *         description: Список задач
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/TodosResponse'
   *       401:
   *         description: Не авторизован
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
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

  /**
   * @swagger
   * /api/v1/todos:
   *   post:
   *     summary: Создать новую задачу
   *     tags: [Todos]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/TodoRequest'
   *     responses:
   *       201:
   *         description: Задача успешно создана
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/TodoResponse'
   *       400:
   *         description: Ошибка валидации
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       401:
   *         description: Не авторизован
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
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

  /**
   * @swagger
   * /api/v1/todos/{id}:
   *   delete:
   *     summary: Удалить задачу
   *     tags: [Todos]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID задачи
   *     responses:
   *       200:
   *         description: Задача успешно удалена
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 message:
   *                   type: string
   *                   example: "Задача успешно удалена"
   *       404:
   *         description: Задача не найдена
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       401:
   *         description: Не авторизован
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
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
  /**
   * @swagger
   * /api/v1/todos/{id}/complete:
   *   patch:
   *     summary: Завершить задачу
   *     tags: [Todos]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID задачи
   *     responses:
   *       200:
   *         description: Задача успешно завершена
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/TodoResponse'
   *       404:
   *         description: Задача не найдена
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       401:
   *         description: Не авторизован
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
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
