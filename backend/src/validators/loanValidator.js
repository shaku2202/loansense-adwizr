const Joi = require('joi');
const validate = require('./validate');
const { LIMITS, EMPLOYMENT_TYPE } = require('../constants/lendingPolicy');

const numberField = (name, { required, type, range }, { integer = false } = {}) => {
    const { min, max } = LIMITS[name];
    const rangeMessage = `${range}:${min}:${max}`;
    let schema = Joi.number().min(min).max(max).required();
    if (integer) {
        schema = schema.integer();
    }
    return schema.messages({
        'any.required': required,
        'number.base': type,
        'number.integer': type,
        'number.infinity': type,
        'number.unsafe': rangeMessage,
        'number.min': rangeMessage,
        'number.max': rangeMessage
    });
};

const applicationSchema = Joi.object({
    monthlyIncome: numberField('monthlyIncome', { required: '1001', type: '1002', range: '1003' }),
    existingEmi: numberField('existingEmi', { required: '1004', type: '1005', range: '1006' }),
    creditScore: numberField('creditScore', { required: '1007', type: '1008', range: '1009' }, { integer: true }),
    employmentType: Joi.string()
        .valid(...Object.values(EMPLOYMENT_TYPE))
        .required()
        .messages({ 'any.required': '1010', 'any.only': '1011', 'string.base': '1011', 'string.empty': '1010' }),
    loanAmount: numberField('loanAmount', { required: '1012', type: '1013', range: '1014' }),
    tenureMonths: numberField('tenureMonths', { required: '1015', type: '1016', range: '1017' }, { integer: true })
}).messages({ 'object.base': '1019' });

const comparisonSchema = Joi.object({
    first: applicationSchema.required().messages({ 'any.required': '1030' }),
    second: applicationSchema.required().messages({ 'any.required': '1030' })
}).messages({ 'object.base': '1019' });

module.exports = {
    validateApplication: (body) => validate(applicationSchema, body),
    validateComparison: (body) => validate(comparisonSchema, body)
};
