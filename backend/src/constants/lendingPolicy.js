/**
 * Single source of truth for every underwriting number used by the rule engine.
 */
const DECISION = Object.freeze({
    APPROVED: 'APPROVED',
    CONDITIONALLY_APPROVED: 'CONDITIONALLY_APPROVED',
    UNDER_REVIEW: 'UNDER_REVIEW',
    DECLINED: 'DECLINED'
});

const EMPLOYMENT_TYPE = Object.freeze({
    SALARIED: 'SALARIED',
    SELF_EMPLOYED: 'SELF_EMPLOYED'
});

// Ordered from the best tier to the worst. A score belongs to the first tier whose minScore it meets.
const CREDIT_TIERS = Object.freeze([
    { key: 'EXCELLENT', minScore: 750, annualRate: 10.5, decision: DECISION.APPROVED },
    { key: 'GOOD', minScore: 700, annualRate: 12, decision: DECISION.CONDITIONALLY_APPROVED },
    { key: 'FAIR', minScore: 650, annualRate: 14, decision: DECISION.UNDER_REVIEW },
    { key: 'POOR', minScore: 300, annualRate: null, decision: DECISION.DECLINED }
]);

const FOIR_LIMIT = 0.5;

const LIMITS = Object.freeze({
    monthlyIncome: { min: 1000, max: 10000000 },
    existingEmi: { min: 0, max: 10000000 },
    creditScore: { min: 300, max: 900 },
    loanAmount: { min: 50000, max: 5000000 },
    tenureMonths: { min: 6, max: 84 }
});

const DOCUMENTS = Object.freeze({
    [EMPLOYMENT_TYPE.SALARIED]: [
        'PAN card and Aadhaar card',
        'Salary slips for the last 3 months',
        'Bank statements for the last 6 months',
        'Form 16 or latest income tax return'
    ],
    [EMPLOYMENT_TYPE.SELF_EMPLOYED]: [
        'PAN card and Aadhaar card',
        'Income tax returns for the last 2 years',
        'Bank statements for the last 12 months',
        'Business registration or GST certificate'
    ]
});

const ADVISORY = Object.freeze({
    [EMPLOYMENT_TYPE.SALARIED]: 'Lenders usually look at your take-home pay and how long you have been with your employer.',
    [EMPLOYMENT_TYPE.SELF_EMPLOYED]: 'Lenders usually work from the income in your last 2 years of tax returns, so enter a figure your returns can support.'
});

module.exports = { DECISION, EMPLOYMENT_TYPE, CREDIT_TIERS, FOIR_LIMIT, LIMITS, DOCUMENTS, ADVISORY };
