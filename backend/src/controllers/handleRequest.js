const writeJson = require('../utils/writeJson');
const { sendResponse, getCatchErrorMessage } = require('../utils/sendResponse');
const { STATUS_CODE } = require('../constants/statusCodes');

/**
 * Shared controller flow: validate the body (when a validator is given), call the business layer, write the response.
 */
const handleRequest = async (name, request, response, business, validator) => {
    try {
        let body = request.body;
        if (validator) {
            const { value, errorCode, params, field } = validator(body);
            if (errorCode) {
                const failure = sendResponse([STATUS_CODE.VALIDATION_FAILED, { code: errorCode, params, field }, name]);
                return writeJson(response, failure, failure.status);
            }
            body = value;
        }
        const result = await business(body);
        return writeJson(response, result, result.status);
    } catch (error) {
        const failure = getCatchErrorMessage(name, error);
        return writeJson(response, failure, failure.status);
    }
};

module.exports = handleRequest;
