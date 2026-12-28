const jwt = require('jsonwebtoken');
const config = require('../config');
const writeJson = require('../utils/writeJson');
const { sendResponse } = require('../utils/sendResponse');
const { STATUS_CODE } = require('../constants/statusCodes');

const reject = (response, status, code) => writeJson(response, sendResponse([status, { code }, 'authenticate']), status);

const authenticate = (request, response, next) => {
    const [scheme, token] = (request.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
        return reject(response, STATUS_CODE.UNAUTHORIZED, '1025');
    }
    try {
        request.user = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    } catch {
        return reject(response, STATUS_CODE.UNAUTHORIZED, '1026');
    }
    return next();
};

const authorize = (role) => (request, response, next) => (request.user?.role === role ? next() : reject(response, STATUS_CODE.FORBIDDEN, '1027'));

module.exports = { authenticate, authorize };
