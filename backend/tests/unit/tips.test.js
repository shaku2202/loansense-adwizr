const { buildTips } = require('../../src/engine/tips');
const { evaluateLoan } = require('../../src/engine/eligibility');
const { application } = require('../fixtures');

const types = (overrides) => buildTips(application(overrides)).map((tip) => tip.type);

describe('buildTips', () => {
    it('suggests practical fixes when EMIs are too high', () => {
        expect(types({ monthlyIncome: 60000, existingEmi: 6000, creditScore: 720, loanAmount: 1000000 }))
            .toEqual(['CLOSE_EXISTING_EMI', 'REDUCE_AMOUNT', 'EXTEND_TENURE']);
    });

    it('quantifies the effect of closing an EMI', () => {
        const [tip] = buildTips(application({
            monthlyIncome: 60000, existingEmi: 6000, creditScore: 720, loanAmount: 1000000
        }));
        expect(tip.detail).toContain('₹6,000');
        expect(tip.detail).toContain('65.4%');
        expect(tip.detail).toContain('55.4%');
    });

    it('does not suggest closing an EMI that does not exist', () => {
        expect(types({ monthlyIncome: 40000, loanAmount: 1000000 })).not.toContain('CLOSE_EXISTING_EMI');
    });

    it('suggests score improvement below the minimum score', () => {
        expect(types({ creditScore: 600 })).toEqual(['IMPROVE_SCORE', 'REACH_BEST_SCORE']);
    });

    it('covers both score and EMI problems together', () => {
        expect(types({
            creditScore: 600, monthlyIncome: 40000, existingEmi: 8000, loanAmount: 1000000
        })).toEqual(['IMPROVE_SCORE', 'CLOSE_EXISTING_EMI', 'REDUCE_AMOUNT']);
    });

    it('offers savings ideas to approved applicants', () => {
        expect(types({})).toEqual(['SHORTEN_TENURE', 'KEEP_ROOM']);
        expect(types({ creditScore: 660 })).toEqual(['IMPROVE_SCORE', 'REACH_BEST_SCORE', 'SHORTEN_TENURE']);
    });

    it('returns at most three tips', () => {
        expect(buildTips(application({ creditScore: 660, monthlyIncome: 30000, existingEmi: 5000 })).length).toBeLessThanOrEqual(3);
    });
});

describe('at least two tips whenever the answer is not a full approval', () => {
    const cases = [];
    [1000, 15000, 60000, 1000000].forEach((monthlyIncome) => [0, 0.4, 0.7].forEach((share) => [300, 650, 700, 750].forEach((creditScore) => {
        [50000, 1000000, 5000000].forEach((loanAmount) => [6, 36, 84].forEach((tenureMonths) => {
            cases.push(application({
                monthlyIncome, existingEmi: monthlyIncome * share, creditScore, loanAmount, tenureMonths
            }));
        }));
    })));

    it(`holds across ${cases.length} profiles`, () => {
        const failures = cases.filter((input) => evaluateLoan(input).decision !== 'APPROVED' && buildTips(input).length < 2);
        expect(failures).toEqual([]);
    });
});
