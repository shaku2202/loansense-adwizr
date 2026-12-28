/**
 * Runs a Joi schema and translates the first failure into an error code.
 */
const validate = (schema, body) => {
    const { error, value } = schema.validate(body ?? {}, { abortEarly: true, convert: true });
    if (!error) {
        return { value };
    }
    const [detail] = error.details;
    const { context = {}, path } = detail;
    // Schemas set each custom message to "<code>" or "<code>:<min>:<max>".
    const match = /^(\d{4})(?::(\d+):(\d+))?$/.exec(detail.message);
    const code = match ? match[1] : detail.type === 'object.unknown' ? '1018' : '1019';
    const params = match && match[2] !== undefined ? { min: match[2], max: match[3] } : context;
    return { errorCode: code, params, field: path.join('.') || undefined };
};

module.exports = validate;
