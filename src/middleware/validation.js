const Joi = require('joi');
const { AppError } = require('./errorHandler');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      const message = error.details.map(detail => detail.message).join(', ');
      return next(new AppError(message, 400));
    }
    
    next();
  };
};

// Схемы валидации для пользователей
const userSchemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().min(2).required()
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  update: Joi.object({
    name: Joi.string().min(2),
    email: Joi.string().email()
  }).min(1)
};

// Схемы валидации для задач
const todoSchemas = {
  create: Joi.object({
    title: Joi.string().min(1).max(255).required(),
    description: Joi.string().max(1000).allow(''),
    due_date: Joi.date().iso().greater('now')
  }),

  update: Joi.object({
    title: Joi.string().min(1).max(255),
    description: Joi.string().max(1000).allow(''),
    completed: Joi.boolean(),
    due_date: Joi.date().iso().allow(null)
  }).min(1)
};

module.exports = {
  validate,
  userSchemas,
  todoSchemas
};
