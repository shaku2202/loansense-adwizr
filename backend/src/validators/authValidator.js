const Joi = require('joi');
const validate = require('./validate');

const email = Joi.string()
    .trim()
    .lowercase()
    .email({ tlds: { allow: false } })
    .max(120)
    .required()
    .messages({ '*': '1021' });

const signupSchema = Joi.object({
    name: Joi.string().trim().min(2).max(60).required().messages({ '*': '1020' }),
    email,
    password: Joi.string()
        .min(8)
        .max(64)
        .pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
        .required()
        .messages({ '*': '1022' })
}).messages({ 'object.base': '1019' });

const loginSchema = Joi.object({
    email,
    password: Joi.string().max(64).required().messages({ '*': '1024' })
}).messages({ 'object.base': '1019' });

module.exports = {
    validateSignup: (body) => validate(signupSchema, body),
    validateLogin: (body) => validate(loginSchema, body)
};
