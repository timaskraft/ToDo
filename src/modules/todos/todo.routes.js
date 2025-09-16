const express = require('express');
const TodoController = require('./todo.controller');
const { authenticateToken } = require('../../middleware/auth');
const { validate, todoSchemas } = require('../../middleware/validation');

const router = express.Router();

// Все маршруты требуют аутентификации
router.use(authenticateToken);

// Маршруты для работы с задачами
router.get('/', TodoController.list);
router.get('/stats', TodoController.getStats);
router.get('/:id', TodoController.getById);
router.post('/', 
  validate(todoSchemas.create), 
  TodoController.create
);
router.patch('/:id', 
  validate(todoSchemas.update), 
  TodoController.update
);
router.delete('/:id', TodoController.delete);

// Маршруты для изменения статуса задач
router.patch('/:id/complete', TodoController.complete);
router.patch('/:id/uncomplete', TodoController.uncomplete);

module.exports = router;
