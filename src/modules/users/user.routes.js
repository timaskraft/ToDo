const express = require('express');
const UserController = require('./user.controller');
const { authenticateToken } = require('../../middleware/auth');
const { validate, userSchemas } = require('../../middleware/validation');

const router = express.Router();

// Публичные маршруты (не требуют аутентификации)
router.post('/register', 
  validate(userSchemas.register), 
  UserController.register
);

router.post('/login', 
  validate(userSchemas.login), 
  UserController.login
);

// Защищенные маршруты (требуют аутентификации)
router.use(authenticateToken);

router.get('/profile', UserController.getProfile);
router.patch('/profile', 
  validate(userSchemas.update), 
  UserController.updateProfile
);
router.delete('/profile', UserController.deleteUser);
router.patch('/password', UserController.changePassword);

module.exports = router;
