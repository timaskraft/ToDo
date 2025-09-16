const UserService = require('./user.service');
const { generateToken } = require('../../middleware/auth');

const UserController = {
  // Регистрация
  async register(req, res, next) {
    try {
      const user = await UserService.register(req.body);
      
      // Генерируем JWT токен
      const token = generateToken({ 
        id: user.id, 
        email: user.email 
      });

      res.status(201).json({
        status: 'success',
        message: 'Пользователь успешно зарегистрирован',
        data: {
          user,
          token
        }
      });
    } catch (err) {
      next(err);
    }
  },

  // Вход в систему
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await UserService.login(email, password);
      
      // Генерируем JWT токен
      const token = generateToken({ 
        id: user.id, 
        email: user.email 
      });

      res.json({
        status: 'success',
        message: 'Успешный вход в систему',
        data: {
          user,
          token
        }
      });
    } catch (err) {
      next(err);
    }
  },

  // Получить профиль
  async getProfile(req, res, next) {
    try {
      const user = await UserService.getProfile(req.user.id);
      
      res.json({
        status: 'success',
        data: { user }
      });
    } catch (err) {
      next(err);
    }
  },

  // Обновить профиль
  async updateProfile(req, res, next) {
    try {
      const user = await UserService.updateProfile(req.user.id, req.body);
      
      res.json({
        status: 'success',
        message: 'Профиль успешно обновлен',
        data: { user }
      });
    } catch (err) {
      next(err);
    }
  },

  // Удалить пользователя
  async deleteUser(req, res, next) {
    try {
      const result = await UserService.deleteUser(req.user.id);
      
      res.json({
        status: 'success',
        message: result.message
      });
    } catch (err) {
      next(err);
    }
  },

  // Изменить пароль
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await UserService.changePassword(
        req.user.id, 
        currentPassword, 
        newPassword
      );
      
      res.json({
        status: 'success',
        message: result.message
      });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = UserController;
