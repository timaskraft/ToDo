const bcrypt = require('bcryptjs');
const UserModel = require('./user.model');
const { AppError } = require('../../middleware/errorHandler');

const UserService = {
  // Регистрация пользователя
  async register(userData) {
    const { email, password, name } = userData;

    // Проверяем, не существует ли уже пользователь с таким email
    const existingUser = await UserModel.getByEmail(email);
    if (existingUser) {
      throw new AppError('Пользователь с таким email уже существует', 409);
    }

    // Хешируем пароль
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Создаем пользователя
    const user = await UserModel.create({
      email,
      password_hash: passwordHash,
      name
    });

    return user;
  },

  // Аутентификация пользователя
  async login(email, password) {
    // Получаем пользователя с паролем
    const user = await UserModel.getByEmailWithPassword(email);
    if (!user) {
      throw new AppError('Неверный email или пароль', 401);
    }

    // Проверяем пароль
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Неверный email или пароль', 401);
    }

    // Возвращаем пользователя без пароля
    const { password_hash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  // Получить профиль пользователя
  async getProfile(userId) {
    const user = await UserModel.getById(userId);
    if (!user) {
      throw new AppError('Пользователь не найден', 404);
    }

    return user;
  },

  // Обновить профиль пользователя
  async updateProfile(userId, updateData) {
    const { email, name } = updateData;

    // Если обновляется email, проверяем уникальность
    if (email) {
      const existingUser = await UserModel.getByEmail(email);
      if (existingUser && existingUser.id !== userId) {
        throw new AppError('Пользователь с таким email уже существует', 409);
      }
    }

    const user = await UserModel.update(userId, { email, name });
    if (!user) {
      throw new AppError('Пользователь не найден', 404);
    }

    return user;
  },

  // Удалить пользователя
  async deleteUser(userId) {
    const userExists = await UserModel.exists(userId);
    if (!userExists) {
      throw new AppError('Пользователь не найден', 404);
    }

    await UserModel.delete(userId);
    return { message: 'Пользователь успешно удален' };
  },

  // Изменить пароль
  async changePassword(userId, currentPassword, newPassword) {
    // Получаем пользователя с паролем
    const user = await UserModel.getByEmailWithPassword(userId);
    if (!user) {
      throw new AppError('Пользователь не найден', 404);
    }

    // Проверяем текущий пароль
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isCurrentPasswordValid) {
      throw new AppError('Неверный текущий пароль', 400);
    }

    // Хешируем новый пароль
    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    // Обновляем пароль
    await UserModel.update(userId, { password_hash: newPasswordHash });

    return { message: 'Пароль успешно изменен' };
  }
};

module.exports = UserService;
