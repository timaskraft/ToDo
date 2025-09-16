const UserService = require('./user.service');
const { generateToken } = require('../../middleware/auth');

/**
 * @swagger
 * components:
 *   schemas:
 *     RegisterRequest:
 *       type: object
 *       required:
 *         - username
 *         - email
 *         - password
 *       properties:
 *         username:
 *           type: string
 *           description: Имя пользователя
 *           example: "john_doe"
 *         email:
 *           type: string
 *           format: email
 *           description: Email пользователя
 *           example: "john@example.com"
 *         password:
 *           type: string
 *           minLength: 6
 *           description: Пароль пользователя
 *           example: "password123"
 *     LoginRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Email пользователя
 *           example: "john@example.com"
 *         password:
 *           type: string
 *           description: Пароль пользователя
 *           example: "password123"
 *     AuthResponse:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           example: "success"
 *         message:
 *           type: string
 *           example: "Пользователь успешно зарегистрирован"
 *         data:
 *           type: object
 *           properties:
 *             user:
 *               $ref: '#/components/schemas/User'
 *             token:
 *               type: string
 *               description: JWT токен для аутентификации
 *               example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 */

const UserController = {
  /**
   * @swagger
   * /api/v1/auth/register:
   *   post:
   *     summary: Регистрация нового пользователя
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/RegisterRequest'
   *     responses:
   *       201:
   *         description: Пользователь успешно зарегистрирован
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AuthResponse'
   *       400:
   *         description: Ошибка валидации
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       409:
   *         description: Пользователь уже существует
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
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

  /**
   * @swagger
   * /api/v1/auth/login:
   *   post:
   *     summary: Вход в систему
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/LoginRequest'
   *     responses:
   *       200:
   *         description: Успешный вход в систему
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AuthResponse'
   *       401:
   *         description: Неверные учетные данные
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       400:
   *         description: Ошибка валидации
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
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

  /**
   * @swagger
   * /api/v1/auth/profile:
   *   get:
   *     summary: Получить профиль пользователя
   *     tags: [Authentication]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Профиль пользователя
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: string
   *                   example: "success"
   *                 data:
   *                   type: object
   *                   properties:
   *                     user:
   *                       $ref: '#/components/schemas/User'
   *       401:
   *         description: Не авторизован
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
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
