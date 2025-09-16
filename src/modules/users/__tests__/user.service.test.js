const UserService = require('../user.service');
const UserModel = require('../user.model');
const { AppError } = require('../../../middleware/errorHandler');

// Мокаем модель
jest.mock('../user.model');

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    test('должен создать нового пользователя', async () => {
      // Arrange
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };
      
      UserModel.getByEmail.mockResolvedValue(null);
      UserModel.create.mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User'
      });

      // Act
      const result = await UserService.register(userData);

      // Assert
      expect(UserModel.getByEmail).toHaveBeenCalledWith('test@example.com');
      expect(UserModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@example.com',
          name: 'Test User',
          password_hash: expect.any(String)
        })
      );
      expect(result).toEqual({
        id: 1,
        email: 'test@example.com',
        name: 'Test User'
      });
    });

    test('должен выбросить ошибку если пользователь уже существует', async () => {
      // Arrange
      const userData = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Test User'
      };
      
      UserModel.getByEmail.mockResolvedValue({
        id: 1,
        email: 'existing@example.com'
      });

      // Act & Assert
      await expect(UserService.register(userData))
        .rejects
        .toThrow(AppError);
      
      expect(UserModel.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    test('должен аутентифицировать пользователя с правильными данными', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'password123';
      
      UserModel.getByEmailWithPassword.mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        password_hash: '$2a$10$hashedpassword'
      });

      // Мокаем bcrypt.compare
      const bcrypt = require('bcryptjs');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

      // Act
      const result = await UserService.login(email, password);

      // Assert
      expect(UserModel.getByEmailWithPassword).toHaveBeenCalledWith(email);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, '$2a$10$hashedpassword');
      expect(result).toEqual({
        id: 1,
        email: 'test@example.com',
        name: 'Test User'
      });
    });

    test('должен выбросить ошибку при неверном email', async () => {
      // Arrange
      UserModel.getByEmailWithPassword.mockResolvedValue(null);

      // Act & Assert
      await expect(UserService.login('wrong@example.com', 'password123'))
        .rejects
        .toThrow(AppError);
    });

    test('должен выбросить ошибку при неверном пароле', async () => {
      // Arrange
      UserModel.getByEmailWithPassword.mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        password_hash: '$2a$10$hashedpassword'
      });

      const bcrypt = require('bcryptjs');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

      // Act & Assert
      await expect(UserService.login('test@example.com', 'wrongpassword'))
        .rejects
        .toThrow(AppError);
    });
  });

  describe('getProfile', () => {
    test('должен вернуть профиль пользователя', async () => {
      // Arrange
      const userId = 1;
      const user = {
        id: 1,
        email: 'test@example.com',
        name: 'Test User'
      };
      
      UserModel.getById.mockResolvedValue(user);

      // Act
      const result = await UserService.getProfile(userId);

      // Assert
      expect(UserModel.getById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(user);
    });

    test('должен выбросить ошибку если пользователь не найден', async () => {
      // Arrange
      UserModel.getById.mockResolvedValue(null);

      // Act & Assert
      await expect(UserService.getProfile(999))
        .rejects
        .toThrow(AppError);
    });
  });
});
