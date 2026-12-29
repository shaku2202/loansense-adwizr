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
    // Range a borrower may explore. Without a choice, the credit tier rate applies.
    interestRate: { min: 8, max: 24 }
});

// The loan type sets how much can be borrowed, for how long and which extra papers are needed.
const LOAN_TYPES = Object.freeze({
    PERSONAL: {
        label: 'Personal loan', loanAmount: { min: 50000, max: 5000000 }, tenureMonths: { min: 6, max: 84 }, documents: []
    },
    HOME: {
        label: 'Home loan', loanAmount: { min: 100000, max: 50000000 }, tenureMonths: { min: 12, max: 360 }, documents: ['Property papers and sale agreement']
    },
    CAR: {
        label: 'Car loan', loanAmount: { min: 50000, max: 10000000 }, tenureMonths: { min: 12, max: 96 }, documents: ['Price quotation from the vehicle dealer']
    },
    EDUCATION: {
        label: 'Education loan', loanAmount: { min: 50000, max: 15000000 }, tenureMonths: { min: 12, max: 180 }, documents: ['Admission letter and fee structure']
    },
    BUSINESS: {
        label: 'Business loan', loanAmount: { min: 50000, max: 20000000 }, tenureMonths: { min: 6, max: 120 }, documents: ['Business financial statements for the last 2 years']
    }
});

const DEFAULT_LOAN_TYPE = 'PERSONAL';

const CO_APPLICANT_DOCUMENT = 'PAN card, Aadhaar card and income proof of the co-applicant';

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

module.exports = {
    DECISION,
    EMPLOYMENT_TYPE,
    CREDIT_TIERS,
    FOIR_LIMIT,
    LIMITS,
    LOAN_TYPES,
    DEFAULT_LOAN_TYPE,
    CO_APPLICANT_DOCUMENT,
    DOCUMENTS,
    ADVISORY
};
