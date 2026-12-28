const errors = require('../constants/errors.json');
const success = require('../constants/success.json');
const { STATUS_CODE } = require('../constants/statusCodes');
const fillTemplate = require('./fillTemplate');

/**
 * Builds the standard API response from a status, a message code and the calling function name.
 */
const sendResponse = ([status, { code, data, params, field }, functionName]) => {
    const isSuccess = status < STATUS_CODE.BAD_REQUESTS;
    const template = (isSuccess ? success : errors)[code];
    const response = {
        status,
        success: isSuccess,
        code,
        message: fillTemplate(template, params)
    };

    if (field) {
        response.field = field;
    }
    if (data !== undefined) {
        response.data = data;
    }
    if (!isSuccess && process.env.NODE_ENV !== 'test') {
        console.warn(`[${functionName}] ${code}: ${response.message}`);
    }
    return response;
};

const getCatchErrorMessage = (functionName, error) => {
    console.error(`[${functionName}]`, error);
    return sendResponse([STATUS_CODE.INTERNAL_SERVER_ERROR, { code: '1031' }, functionName]);
};

module.exports = { sendResponse, getCatchErrorMessage };
