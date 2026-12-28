const handleRequest = require('./handleRequest');
const authBusiness = require('../business/authBusiness');
const { validateSignup, validateLogin } = require('../validators/authValidator');

const signupController = (request, response) => handleRequest('signupController', request, response, authBusiness.signupBusiness, validateSignup);

const loginController = (request, response) => handleRequest('loginController', request, response, authBusiness.loginBusiness, validateLogin);

module.exports = { signupController, loginController };
