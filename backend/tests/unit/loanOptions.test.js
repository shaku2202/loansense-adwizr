const { Sequelize, DataTypes } = require('sequelize');
const { evaluateLoan } = require('../../src/engine/eligibility');
const { validateApplication } = require('../../src/validators/loanValidator');
const { buildFacts, buildFallback } = require('../../src/business/explanationPrompt');
const addMissingColumns = require('../../src/models/addMissingColumns');
const { application } = require('../fixtures');

const tight = { monthlyIncome: 60000, existingEmi: 6000, loanAmount: 1000000 };
const partner = { monthlyIncome: 40000, existingEmi: 0, creditScore: 760 };

describe('interest rate chosen by the borrower', () => {
    it('uses the tier rate when none is chosen', () => {
        const result = evaluateLoan(application({ creditScore: 720, interestRate: null }));
        expect(result).toMatchObject({ isCustomRate: false, standardRate: 12, offer: { annualRate: 12 } });
    });

    it('applies the chosen rate to the EMI and schedule', () => {
        const result = evaluateLoan(application({ creditScore: 720, interestRate: 18 }));
        expect(result).toMatchObject({ isCustomRate: true, standardRate: 12, offer: { annualRate: 18, emi: 18076.2 } });
        expect(result.offer.schedule[0].interest).toBe(7500);
    });

    it('can turn an affordable loan into a FOIR decline', () => {
        const base = application({ monthlyIncome: 36000 });
        expect(evaluateLoan(base).decision).toBe('APPROVED');
        expect(evaluateLoan({ ...base, interestRate: 24 }).reasonCode).toBe('FOIR_EXCEEDED');
    });

    it('does not create an offer below the minimum score', () => {
        expect(evaluateLoan(application({ creditScore: 600, interestRate: 9 }))).toMatchObject({ offer: null, isCustomRate: false });
    });
});

describe('co-applicant', () => {
    it('adds income so a declined loan can pass', () => {
        expect(evaluateLoan(application(tight)).decision).toBe('DECLINED');
        const joint = evaluateLoan(application({ ...tight, coApplicant: partner }));
        expect(joint.decision).toBe('APPROVED');
        expect(joint.coApplicant).toMatchObject({ counted: true, combinedIncome: 100000, combinedEmi: 6000 });
    });

    it('is not counted with a score below the minimum', () => {
        const result = evaluateLoan(application({ ...tight, coApplicant: { ...partner, creditScore: 649 } }));
        expect(result.decision).toBe('DECLINED');
        expect(result.coApplicant).toMatchObject({ counted: false, combinedIncome: 60000 });
    });

    it('does not change the rate, which follows the main applicant', () => {
        expect(evaluateLoan(application({ creditScore: 660, coApplicant: partner })).offer.annualRate).toBe(14);
    });

    it('words the tips for two people', () => {
        const result = evaluateLoan(application({ ...tight, loanAmount: 3000000, coApplicant: { ...partner, existingEmi: 2000 } }));
        expect(result.tips[0].detail).toContain('the combined');
        expect(result.reason).toContain('combined monthly income');
    });

    it('is described in the standard explanation', () => {
        const input = application({ ...tight, coApplicant: partner });
        const fallback = buildFallback(buildFacts(input, evaluateLoan(input)));
        expect(fallback.summary).toContain('co-applicant income and EMIs are included');
    });
});

describe('loan type', () => {
    it('allows a long, large home loan', () => {
        const input = application({ loanType: 'HOME', loanAmount: 8000000, tenureMonths: 240, monthlyIncome: 200000 });
        expect(validateApplication(input).errorCode).toBeUndefined();
        const result = evaluateLoan(input);
        expect(result.offer.schedule).toHaveLength(240);
        expect(result.documents).toContain('Property papers and sale agreement');
    });

    it.each([
        [{ tenureMonths: 120 }, '1017'],
        [{ loanAmount: 8000000 }, '1014'],
        [{ loanType: 'BOAT' }, '1032'],
        [{ interestRate: 7.9 }, '1033'],
        [{ interestRate: 24.1 }, '1033'],
        [{ coApplicant: { ...partner, monthlyIncome: 10 } }, '1034'],
        [{ coApplicant: { monthlyIncome: 40000, creditScore: 700 } }, '1035'],
        [{ coApplicant: { ...partner, creditScore: 901 } }, '1036'],
        [{ coApplicant: 'yes' }, '1037']
    ])('%j gives %s', (override, code) => {
        expect(validateApplication(application(override)).errorCode).toBe(code);
    });

    it('defaults to a personal loan', () => {
        expect(validateApplication(application()).value.loanType).toBe('PERSONAL');
    });
});

describe('adding columns to an existing table', () => {
    it('keeps stored rows', async () => {
        const sequelize = new Sequelize({ dialect: 'sqlite', storage: ':memory:', logging: false });
        const Old = sequelize.define('Item', { name: DataTypes.STRING });
        await sequelize.sync();
        await Old.create({ name: 'kept' });
        const New = sequelize.define('Item', { name: DataTypes.STRING, note: DataTypes.STRING });

        await expect(addMissingColumns(sequelize, New)).resolves.toEqual(['note']);
        await expect(addMissingColumns(sequelize, New)).resolves.toEqual([]);
        expect((await New.findOne()).name).toBe('kept');
        await sequelize.close();
    });
});
