const request = require('supertest');
const app = require('../../app');
const testDb = global.testDb;

describe('Auth Integration Tests', () => {
  beforeEach(async () => {
    // Очищаем таблицы
    await testDb('todos').del();
    await testDb('users').del();
  });

  describe('POST /api/v1/auth/register', () => {
    test('должен зарегистрировать нового пользователя', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.status).toBe('success');
      expect(response.body.data.user.email).toBe(userData.email);
      expect(response.body.data.user.name).toBe(userData.name);
      expect(response.body.data.token).toBeDefined();
      expect(response.body.data.user.password).toBeUndefined();
    });

    test('должен вернуть ошибку при невалидных данных', async () => {
      const invalidData = {
        email: 'invalid-email',
        password: '123',
        name: ''
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.status).toBe('error');
    });

    test('должен вернуть ошибку при дублировании email', async () => {
      const userData = {
        email: 'duplicate@example.com',
        password: 'password123',
        name: 'User 1'
      };

      // Регистрируем первого пользователя
      await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(201);

      // Пытаемся зарегистрировать второго с тем же email
      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(409);

      expect(response.body.status).toBe('error');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      // Создаем тестового пользователя
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };

      await request(app)
        .post('/api/v1/auth/register')
        .send(userData);
    });

    test('должен войти в систему с правильными данными', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.user.email).toBe(loginData.email);
      expect(response.body.data.token).toBeDefined();
    });

    test('должен вернуть ошибку при неверном пароле', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.status).toBe('error');
    });

    test('должен вернуть ошибку при несуществующем email', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(loginData)
        .expect(401);

      expect(response.body.status).toBe('error');
    });
  });

  describe('GET /api/v1/auth/profile', () => {
    let authToken;

    beforeEach(async () => {
      // Создаем пользователя и получаем токен
      const userData = {
        email: 'profile@example.com',
        password: 'password123',
        name: 'Profile User'
      };

      const registerResponse = await request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      authToken = registerResponse.body.data.token;
    });

    test('должен вернуть профиль аутентифицированного пользователя', async () => {
      const response = await request(app)
        .get('/api/v1/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBe('success');
      expect(response.body.data.user.email).toBe('profile@example.com');
    });

    test('должен вернуть ошибку без токена', async () => {
      const response = await request(app)
        .get('/api/v1/auth/profile')
        .expect(401);

      expect(response.body.status).toBe('error');
    });

    test('должен вернуть ошибку с недействительным токеном', async () => {
      const response = await request(app)
        .get('/api/v1/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);

      expect(response.body.status).toBe('error');
    });
  });
});
