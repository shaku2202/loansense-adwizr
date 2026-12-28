const { rateLimit } = require('express-rate-limit');
const writeJson = require('../utils/writeJson');
const { sendResponse } = require('../utils/sendResponse');
const { STATUS_CODE } = require('../constants/statusCodes');

const createRateLimiter = (limit) => rateLimit({
    windowMs: 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === 'test',
    handler: (request, response) => writeJson(
        response,
        sendResponse([STATUS_CODE.TOO_MANY_REQUESTS, { code: '1029' }, 'rateLimiter']),
        STATUS_CODE.TOO_MANY_REQUESTS
    )
});

module.exports = createRateLimiter;
