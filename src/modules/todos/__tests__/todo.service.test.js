const TodoService = require('../todo.service');
const TodoModel = require('../todo.model');
const { AppError } = require('../../../middleware/errorHandler');

// Мокаем модель
jest.mock('../todo.model');

describe('TodoService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createTodo', () => {
    test('должен создать новую задачу', async () => {
      // Arrange
      const userId = 1;
      const todoData = {
        title: 'Test Todo',
        description: 'Test Description',
        due_date: '2024-12-31T23:59:59.000Z'
      };
      
      const createdTodo = {
        id: 1,
        user_id: 1,
        title: 'Test Todo',
        description: 'Test Description',
        due_date: '2024-12-31T23:59:59.000Z',
        completed: false
      };
      
      TodoModel.create.mockResolvedValue(createdTodo);

      // Act
      const result = await TodoService.createTodo(userId, todoData);

      // Assert
      expect(TodoModel.create).toHaveBeenCalledWith({
        user_id: userId,
        title: 'Test Todo',
        description: 'Test Description',
        due_date: '2024-12-31T23:59:59.000Z'
      });
      expect(result).toEqual(createdTodo);
    });

    test('должен выбросить ошибку если заголовок пустой', async () => {
      // Act & Assert
      await expect(TodoService.createTodo(1, { title: '' }))
        .rejects
        .toThrow(AppError);
      
      await expect(TodoService.createTodo(1, {}))
        .rejects
        .toThrow(AppError);
    });

    test('должен выбросить ошибку если заголовок слишком длинный', async () => {
      // Arrange
      const longTitle = 'a'.repeat(256);

      // Act & Assert
      await expect(TodoService.createTodo(1, { title: longTitle }))
        .rejects
        .toThrow(AppError);
    });

    test('должен выбросить ошибку если описание слишком длинное', async () => {
      // Arrange
      const longDescription = 'a'.repeat(1001);

      // Act & Assert
      await expect(TodoService.createTodo(1, { 
        title: 'Test', 
        description: longDescription 
      }))
        .rejects
        .toThrow(AppError);
    });

    test('должен выбросить ошибку если дата в прошлом', async () => {
      // Arrange
      const pastDate = new Date('2020-01-01').toISOString();

      // Act & Assert
      await expect(TodoService.createTodo(1, { 
        title: 'Test', 
        due_date: pastDate 
      }))
        .rejects
        .toThrow(AppError);
    });
  });

  describe('updateTodo', () => {
    test('должен обновить задачу', async () => {
      // Arrange
      const todoId = 1;
      const userId = 1;
      const updateData = {
        title: 'Updated Todo',
        completed: true
      };
      
      const existingTodo = {
        id: 1,
        user_id: 1,
        title: 'Original Todo',
        completed: false
      };
      
      const updatedTodo = {
        id: 1,
        user_id: 1,
        title: 'Updated Todo',
        completed: true
      };
      
      TodoModel.getByIdAndUser.mockResolvedValue(existingTodo);
      TodoModel.updateByUser.mockResolvedValue(updatedTodo);

      // Act
      const result = await TodoService.updateTodo(todoId, userId, updateData);

      // Assert
      expect(TodoModel.getByIdAndUser).toHaveBeenCalledWith(todoId, userId);
      expect(TodoModel.updateByUser).toHaveBeenCalledWith(todoId, userId, {
        title: 'Updated Todo',
        completed: true
      });
      expect(result).toEqual(updatedTodo);
    });

    test('должен выбросить ошибку если задача не найдена', async () => {
      // Arrange
      TodoModel.getByIdAndUser.mockResolvedValue(null);

      // Act & Assert
      await expect(TodoService.updateTodo(999, 1, { title: 'Test' }))
        .rejects
        .toThrow(AppError);
    });
  });

  describe('deleteTodo', () => {
    test('должен удалить задачу', async () => {
      // Arrange
      const todoId = 1;
      const userId = 1;
      
      TodoModel.belongsToUser.mockResolvedValue(true);
      TodoModel.deleteByUser.mockResolvedValue(1);

      // Act
      const result = await TodoService.deleteTodo(todoId, userId);

      // Assert
      expect(TodoModel.belongsToUser).toHaveBeenCalledWith(todoId, userId);
      expect(TodoModel.deleteByUser).toHaveBeenCalledWith(todoId, userId);
      expect(result).toEqual({ message: 'Задача успешно удалена' });
    });

    test('должен выбросить ошибку если задача не найдена', async () => {
      // Arrange
      TodoModel.belongsToUser.mockResolvedValue(false);

      // Act & Assert
      await expect(TodoService.deleteTodo(999, 1))
        .rejects
        .toThrow(AppError);
    });
  });

  describe('completeTodo', () => {
    test('должен отметить задачу как выполненную', async () => {
      // Arrange
      const todoId = 1;
      const userId = 1;
      const completedTodo = {
        id: 1,
        user_id: 1,
        title: 'Test Todo',
        completed: true
      };
      
      TodoModel.complete.mockResolvedValue(completedTodo);

      // Act
      const result = await TodoService.completeTodo(todoId, userId);

      // Assert
      expect(TodoModel.complete).toHaveBeenCalledWith(todoId, userId);
      expect(result).toEqual(completedTodo);
    });

    test('должен выбросить ошибку если задача не найдена', async () => {
      // Arrange
      TodoModel.complete.mockResolvedValue(null);

      // Act & Assert
      await expect(TodoService.completeTodo(999, 1))
        .rejects
        .toThrow(AppError);
    });
  });
});
