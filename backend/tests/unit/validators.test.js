const { validateApplication, validateComparison } = require('../../src/validators/loanValidator');
const { validateSignup, validateLogin } = require('../../src/validators/authValidator');
const errors = require('../../src/constants/errors.json');
const { application } = require('../fixtures');

const without = (key) => {
    const body = application();
    delete body[key];
    return body;
};

describe('loan validator', () => {
    it('accepts a valid application and converts numeric strings', () => {
        const { value, errorCode } = validateApplication(application({ monthlyIncome: '60000' }));
        expect(errorCode).toBeUndefined();
        expect(value.monthlyIncome).toBe(60000);
    });

    it.each([
        ['monthlyIncome', '1001'],
        ['existingEmi', '1004'],
        ['creditScore', '1007'],
        ['employmentType', '1010'],
        ['loanAmount', '1012'],
        ['tenureMonths', '1015']
    ])('missing %s gives %s', (field, code) => {
        expect(validateApplication(without(field))).toMatchObject({ errorCode: code, field });
    });

    it.each([
        [{ monthlyIncome: 'abc' }, '1002'],
        [{ monthlyIncome: 999 }, '1003'],
        [{ existingEmi: -1 }, '1006'],
        [{ creditScore: 700.5 }, '1008'],
        [{ creditScore: 299 }, '1009'],
        [{ creditScore: 901 }, '1009'],
        [{ employmentType: 'STUDENT' }, '1011'],
        [{ loanAmount: 49999 }, '1014'],
        [{ tenureMonths: 12.5 }, '1016'],
        [{ tenureMonths: 85 }, '1017'],
        [{ extra: true }, '1018']
    ])('%j gives %s', (override, code) => {
        expect(validateApplication(application(override)).errorCode).toBe(code);
    });

    it.each([{ creditScore: 300 }, { creditScore: 900 }, { existingEmi: 0 }, { tenureMonths: 6 }, { tenureMonths: 84 }])('accepts boundary %j', (override) => {
        expect(validateApplication(application(override)).errorCode).toBeUndefined();
    });

    it('passes the allowed range to the message', () => {
        expect(validateApplication(application({ creditScore: 1000 })).params).toEqual({ min: '300', max: '900' });
    });

    it('rejects a body that is not an object', () => {
        expect(validateApplication('hello').errorCode).toBe('1019');
    });

    it('needs both scenarios to compare', () => {
        expect(validateComparison({ first: application() }).errorCode).toBe('1030');
    });
});

describe('auth validator', () => {
    const signup = { name: 'Asha', email: 'ASHA@Example.com', password: 'Passw0rd1' };

    it('normalises the email', () => {
        expect(validateSignup(signup).value.email).toBe('asha@example.com');
    });

    it.each([
        [{ name: 'A' }, '1020'],
        [{ email: 'nope' }, '1021'],
        [{ password: 'short1' }, '1022'],
        [{ password: 'onlyletters' }, '1022']
    ])('%j gives %s', (override, code) => {
        expect(validateSignup({ ...signup, ...override }).errorCode).toBe(code);
    });

    it('requires a password to log in', () => {
        expect(validateLogin({ email: 'a@b.com' }).errorCode).toBe('1024');
    });
});

describe('error catalogue', () => {
    it('is numbered sequentially from 1001', () => {
        const codes = Object.keys(errors).map(Number);
        expect(codes).toEqual(codes.map((code, index) => 1001 + index));
    });
});
