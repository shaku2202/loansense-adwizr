const { STATUS_CODE } = require('../constants/statusCodes');

const writeJson = (res, payload, status = STATUS_CODE.INTERNAL_SERVER_ERROR) => res.status(status).json(payload);

module.exports = writeJson;
