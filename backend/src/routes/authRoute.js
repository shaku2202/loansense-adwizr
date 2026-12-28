const express = require('express');
const { ROUTES } = require('./routePaths');
const authController = require('../controllers/authController');
const createRateLimiter = require('../middlewares/rateLimiter');

const authRoute = express.Router();
const authLimiter = createRateLimiter(20);

authRoute.post(ROUTES.SIGNUP, authLimiter, (request, response) => authController.signupController(request, response));
authRoute.post(ROUTES.LOGIN, authLimiter, (request, response) => authController.loginController(request, response));

module.exports = authRoute;
