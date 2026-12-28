const express = require('express');
const { ROUTES } = require('./routePaths');
const loanController = require('../controllers/loanController');
const { authenticate, authorize } = require('../middlewares/authenticate');
const createRateLimiter = require('../middlewares/rateLimiter');
const { USER_ROLE } = require('../models/user');

const loanRoute = express.Router();
const explanationLimiter = createRateLimiter(20);

loanRoute.post(ROUTES.ELIGIBILITY, authenticate, (request, response) => loanController.checkEligibilityController(request, response));
loanRoute.post(ROUTES.EXPLANATION, authenticate, explanationLimiter, (request, response) => loanController.explainDecisionController(request, response));
loanRoute.post(ROUTES.COMPARE, authenticate, (request, response) => loanController.compareScenariosController(request, response));
loanRoute.post(ROUTES.HISTORY, authenticate, (request, response) => loanController.saveApplicationController(request, response));
loanRoute.get(ROUTES.HISTORY, authenticate, (request, response) => loanController.getHistoryController(request, response));
loanRoute.get(ROUTES.APPLICATIONS, authenticate, authorize(USER_ROLE.REVIEWER), (request, response) => loanController.getAllApplicationsController(request, response));

module.exports = loanRoute;
