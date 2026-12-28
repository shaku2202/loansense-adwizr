const { evaluateLoan, getMaxEligibleAmount } = require('../../src/engine/eligibility');
const { monthlyInstalment } = require('../../src/engine/emi');
const { application } = require('../fixtures');

describe('decision by credit score', () => {
    it.each([
        [900, 'APPROVED', 10.5],
        [750, 'APPROVED', 10.5],
        [749, 'CONDITIONALLY_APPROVED', 12],
        [700, 'CONDITIONALLY_APPROVED', 12],
        [699, 'UNDER_REVIEW', 14],
        [650, 'UNDER_REVIEW', 14]
    ])('score %d is %s at %d%%', (creditScore, decision, annualRate) => {
        const result = evaluateLoan(application({ creditScore }));
        expect(result.decision).toBe(decision);
        expect(result.offer.annualRate).toBe(annualRate);
    });

    it.each([649, 300])('score %d is declined with no offer', (creditScore) => {
        const result = evaluateLoan(application({ creditScore }));
        expect(result).toMatchObject({
            decision: 'DECLINED',
            reasonCode: 'SCORE_BELOW_MINIMUM',
            offer: null,
            requested: null,
            maxEligibleAmount: 0
        });
    });
});

describe('FOIR check', () => {
    const emi = monthlyInstalment(500000, 10.5, 36);

    it('passes when the share is exactly 50%', () => {
        const result = evaluateLoan(application({ monthlyIncome: (emi + 5000) * 2, existingEmi: 5000 }));
        expect(result.decision).toBe('APPROVED');
        expect(result.foirPercent).toBe(50);
    });

    it('declines when the share is just above 50%', () => {
        const result = evaluateLoan(application({ monthlyIncome: (emi + 5000) * 2 - 1, existingEmi: 5000 }));
        expect(result).toMatchObject({ decision: 'DECLINED', reasonCode: 'FOIR_EXCEEDED', offer: null });
        expect(result.foirPercent).toBeGreaterThan(50);
    });

    it('works with no existing EMI', () => {
        const result = evaluateLoan(application());
        expect(result.currentFoirPercent).toBe(0);
        expect(result.decision).toBe('APPROVED');
    });

    it('declines when existing EMIs alone exceed the limit', () => {
        const result = evaluateLoan(application({ existingEmi: 60000 }));
        expect(result).toMatchObject({ decision: 'DECLINED', maxAffordableEmi: 0, maxEligibleAmount: 0 });
    });

    it('matches the worked example from the plan', () => {
        const result = evaluateLoan(application({
            monthlyIncome: 60000, existingEmi: 6000, creditScore: 720, loanAmount: 1000000
        }));
        expect(result).toMatchObject({ decision: 'DECLINED', foirPercent: 65.4, maxEligibleAmount: 722000 });
        expect(result.requested.emi).toBe(33214.31);
    });
});

describe('boundary worked out from the EMI shown on screen', () => {
    const amounts = Array.from({ length: 100 }, (value, index) => 50000 + index * 17000);

    it('always passes at exactly 50%', () => {
        const declined = amounts.filter((loanAmount) => {
            const shown = monthlyInstalment(loanAmount, 10.5, 36);
            const input = application({ monthlyIncome: Math.round((shown + 5000) * 200) / 100, existingEmi: 5000, loanAmount });
            return evaluateLoan(input).decision !== 'APPROVED';
        });
        expect(declined).toEqual([]);
    });
});

describe('maximum eligible amount', () => {
    it('always passes the FOIR check itself', () => {
        const input = application({ monthlyIncome: 60000, existingEmi: 6000 });
        const amount = getMaxEligibleAmount(input, 12);
        expect(evaluateLoan({ ...input, creditScore: 720, loanAmount: amount }).decision).toBe('CONDITIONALLY_APPROVED');
    });

    it('is capped at the largest loan offered', () => {
        expect(getMaxEligibleAmount(application({ monthlyIncome: 10000000 }), 10.5)).toBe(5000000);
    });
});

describe('documents', () => {
    it('differ by employment type', () => {
        const salaried = evaluateLoan(application());
        const selfEmployed = evaluateLoan(application({ employmentType: 'SELF_EMPLOYED' }));
        expect(selfEmployed.documents).not.toEqual(salaried.documents);
        expect(selfEmployed.decision).toBe(salaried.decision);
    });
});
