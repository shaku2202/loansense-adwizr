const Joi = require('joi');
const validate = require('./validate');
const { LIMITS, LOAN_TYPES, DEFAULT_LOAN_TYPE, EMPLOYMENT_TYPE } = require('../constants/lendingPolicy');

const numberField = ({ min, max }, { required, type, range }, { integer = false } = {}) => {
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

const optionalNumber = ({ min, max }, code, { integer = false } = {}) => {
    const message = `${code}:${min}:${max}`;
    const schema = Joi.number().min(min).max(max);
    return (integer ? schema.integer() : schema).messages({
        'any.required': message,
        'number.base': message,
        'number.integer': message,
        'number.infinity': message,
        'number.unsafe': message,
        'number.min': message,
        'number.max': message
    });
};

const coApplicantSchema = Joi.object({
    monthlyIncome: optionalNumber(LIMITS.monthlyIncome, '1034').required(),
    existingEmi: optionalNumber(LIMITS.existingEmi, '1035').required(),
    creditScore: optionalNumber(LIMITS.creditScore, '1036', { integer: true }).required()
})
    .allow(null)
    .messages({ 'object.base': '1037' });

/** Amount and tenure ranges depend on the loan type, so the schema is built for the requested type. */
const applicationSchema = (body) => {
    const type = LOAN_TYPES[body?.loanType] || LOAN_TYPES[DEFAULT_LOAN_TYPE];
    return Joi.object({
        monthlyIncome: numberField(LIMITS.monthlyIncome, { required: '1001', type: '1002', range: '1003' }),
        existingEmi: numberField(LIMITS.existingEmi, { required: '1004', type: '1005', range: '1006' }),
        creditScore: numberField(LIMITS.creditScore, { required: '1007', type: '1008', range: '1009' }, { integer: true }),
        employmentType: Joi.string()
            .valid(...Object.values(EMPLOYMENT_TYPE))
            .required()
            .messages({ 'any.required': '1010', 'any.only': '1011', 'string.base': '1011', 'string.empty': '1010' }),
        loanType: Joi.string()
            .valid(...Object.keys(LOAN_TYPES))
            .default(DEFAULT_LOAN_TYPE)
            .messages({ '*': '1032' }),
        loanAmount: numberField(type.loanAmount, { required: '1012', type: '1013', range: '1014' }),
        tenureMonths: numberField(type.tenureMonths, { required: '1015', type: '1016', range: '1017' }, { integer: true }),
        interestRate: optionalNumber(LIMITS.interestRate, '1033').allow(null),
        coApplicant: coApplicantSchema
    }).messages({ 'object.base': '1019' });
};

const comparisonSchema = (body) => Joi.object({
    first: applicationSchema(body?.first).required().messages({ 'any.required': '1030' }),
    second: applicationSchema(body?.second).required().messages({ 'any.required': '1030' })
}).messages({ 'object.base': '1019' });

module.exports = {
    validateApplication: (body) => validate(applicationSchema(body), body),
    validateComparison: (body) => validate(comparisonSchema(body), body)
};
