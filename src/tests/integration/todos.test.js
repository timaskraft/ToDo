const request = require('supertest');
const app = require('../../app');
const testDb = global.testDb;

describe('Todos Integration Tests', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // Очищаем таблицы
    await testDb('todos').del();
    await testDb('users').del();

    // Создаем пользователя и получаем токен
    const userData = {
      email: 'todos@example.com',
      password: 'password123',
      name: 'Todos User'
    };

    const registerResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(userData);

    authToken = registerResponse.body.data.token;
    userId = registerResponse.body.data.user.id;
  });

  describe('POST /api/v1/todos', () => {
    test('должен создать новую задачу', async () => {
      const todoData = {
        title: 'Test Todo',
        description: 'Test Description',
        due_date: '2024-12-31T23:59:59.000Z'
      };

      const response = await request(app)
        .post('/api/v1/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send(todoData)
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data.todo.title).toBe(todoData.title);
      expect(response.body.data.todo.user_id).toBe(userId);
      expect(response.body.data.todo.completed).toBe(false);
    });

    test('должен вернуть ошибку при невалидных данных', async () => {
      const invalidData = {
        title: '',
        description: 'a'.repeat(1001)
      };

      const response = await request(app)
        .post('/api/v1/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    test('должен вернуть ошибку без аутентификации', async () => {
      const todoData = {
        title: 'Test Todo'
      };

      const response = await request(app)
        .post('/api/v1/todos')
        .send(todoData)
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /api/v1/todos', () => {
    beforeEach(async () => {
      // Создаем тестовые задачи
      const todos = [
        {
          user_id: userId,
          title: 'Completed Todo',
          description: 'This is completed',
          completed: true
        },
        {
          user_id: userId,
          title: 'Pending Todo',
          description: 'This is pending',
          completed: false
        }
      ];

      await testDb('todos').insert(todos);
    });

    test('должен вернуть все задачи пользователя', async () => {
      const response = await request(app)
        .get('/api/v1/todos')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.todos).toHaveLength(2);
    });

    test('должен фильтровать задачи по статусу', async () => {
      const response = await request(app)
        .get('/api/v1/todos?completed=true')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.todos).toHaveLength(1);
      expect(response.body.data.todos[0].completed).toBe(true);
    });

    test('должен искать задачи по тексту', async () => {
      const response = await request(app)
        .get('/api/v1/todos?search=Completed')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.todos).toHaveLength(1);
      expect(response.body.data.todos[0].title).toBe('Completed Todo');
    });
  });

  describe('PATCH /api/v1/todos/:id/complete', () => {
    let todoId;

    beforeEach(async () => {
      // Создаем задачу
      const [todo] = await testDb('todos').insert({
        user_id: userId,
        title: 'Test Todo',
        completed: false
      }).returning('id');
      
      todoId = todo.id;
    });

    test('должен отметить задачу как выполненную', async () => {
      const response = await request(app)
        .patch(`/api/v1/todos/${todoId}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.todo.completed).toBe(true);
    });

    test('должен вернуть ошибку для несуществующей задачи', async () => {
      const response = await request(app)
        .patch('/api/v1/todos/999/complete')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.status).toBe('error');
    });
  });

  describe('DELETE /api/v1/todos/:id', () => {
    let todoId;

    beforeEach(async () => {
      // Создаем задачу
      const [todo] = await testDb('todos').insert({
        user_id: userId,
        title: 'Test Todo',
        completed: false
      }).returning('id');
      
      todoId = todo.id;
    });

    test('должен удалить задачу', async () => {
      const response = await request(app)
        .delete(`/api/v1/todos/${todoId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.message).toBe('Задача успешно удалена');
    });

    test('должен вернуть ошибку для несуществующей задачи', async () => {
      const response = await request(app)
        .delete('/api/v1/todos/999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /api/v1/todos/stats', () => {
    beforeEach(async () => {
      // Создаем тестовые задачи
      const todos = [
        {
          user_id: userId,
          title: 'Completed Todo 1',
          completed: true
        },
        {
          user_id: userId,
          title: 'Completed Todo 2',
          completed: true
        },
        {
          user_id: userId,
          title: 'Pending Todo 1',
          completed: false
        },
        {
          user_id: userId,
          title: 'Pending Todo 2',
          completed: false
        }
      ];

      await testDb('todos').insert(todos);
    });

    test('должен вернуть статистику задач', async () => {
      const response = await request(app)
        .get('/api/v1/todos/stats')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.stats.total).toBe(4);
      expect(response.body.data.stats.completed).toBe(2);
      expect(response.body.data.stats.pending).toBe(2);
    });
  });
});
