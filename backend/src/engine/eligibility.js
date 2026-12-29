/**
 * The underwriting decision. Pure functions only: no HTTP, database or LLM code.
 */
const {
    DECISION, FOIR_LIMIT, LOAN_TYPES, DEFAULT_LOAN_TYPE, CO_APPLICANT_DOCUMENT, DOCUMENTS, ADVISORY
} = require('../constants/lendingPolicy');
const { combineApplicants, MINIMUM_ELIGIBLE_SCORE } = require('./applicants');
const reasons = require('../constants/decisionReasons.json');
const fillTemplate = require('../utils/fillTemplate');
const { roundMoney, toPercent, toFoirPercent } = require('../utils/format');
const { monthlyInstalment, calculatePrincipal } = require('./emi');
const { calculateFoir, isWithinFoirLimit, maxAffordableEmi } = require('./foir');
const { getCreditTier } = require('./creditTier');
const { buildSchedule } = require('./schedule');
const { buildTips } = require('./tips');

const REASON_BY_TIER = { EXCELLENT: 'SCORE_EXCELLENT', GOOD: 'SCORE_GOOD', FAIR: 'SCORE_FAIR' };

/** Largest loan, rounded down to the nearest thousand, that passes the FOIR check. */
const getMaxEligibleAmount = ({ monthlyIncome, existingEmi, tenureMonths, loanType = DEFAULT_LOAN_TYPE }, annualRate) => {
    const { loanAmount: range } = LOAN_TYPES[loanType];
    const principal = calculatePrincipal(maxAffordableEmi(monthlyIncome, existingEmi), annualRate, tenureMonths);
    const rounded = Math.floor(principal / 1000) * 1000;
    if (rounded < range.min) {
        return 0;
    }
    return Math.min(rounded, range.max);
};

const evaluateLoan = (application) => {
    const {
        creditScore, employmentType, loanAmount, tenureMonths, interestRate, loanType = DEFAULT_LOAN_TYPE
    } = application;
    const { effective, coApplicant } = combineApplicants(application);
    const { monthlyIncome, existingEmi } = effective;
    const tier = getCreditTier(creditScore);
    const hasRate = tier.annualRate !== null;
    const annualRate = hasRate ? (interestRate ?? tier.annualRate) : null;
    const newEmi = hasRate ? monthlyInstalment(loanAmount, annualRate, tenureMonths) : 0;
    const foir = calculateFoir(existingEmi, newEmi, monthlyIncome);

    let decision = tier.decision;
    let reasonCode = REASON_BY_TIER[tier.key];
    if (!hasRate) {
        reasonCode = 'SCORE_BELOW_MINIMUM';
    } else if (!isWithinFoirLimit(foir)) {
        decision = DECISION.DECLINED;
        reasonCode = 'FOIR_EXCEEDED';
    }

    const isDeclined = decision === DECISION.DECLINED;
    const schedule = hasRate ? buildSchedule(loanAmount, annualRate, tenureMonths) : null;
    const offer = isDeclined
        ? null
        : {
            approvedAmount: loanAmount,
            annualRate,
            tenureMonths,
            emi: schedule.emi,
            totalInterest: schedule.totalInterest,
            totalRepayment: schedule.totalRepayment,
            schedule: schedule.rows
        };

    // Figures for the loan as requested, shown even when it is declined.
    const requested = hasRate
        ? { annualRate, emi: schedule.emi, totalInterest: schedule.totalInterest, totalRepayment: schedule.totalRepayment }
        : null;

    return {
        decision,
        reasonCode,
        reason: fillTemplate(reasons[reasonCode], {
            incomeLabel: coApplicant?.counted ? 'combined monthly income' : 'monthly income',
            creditScore,
            minimumScore: MINIMUM_ELIGIBLE_SCORE,
            foirPercent: toFoirPercent(foir, FOIR_LIMIT),
            foirLimitPercent: toPercent(FOIR_LIMIT)
        }),
        creditTier: tier.key,
        loanType,
        standardRate: tier.annualRate,
        isCustomRate: hasRate && annualRate !== tier.annualRate,
        coApplicant,
        // For scores without a rate, this is the share taken by existing EMIs only.
        foirPercent: toFoirPercent(foir, FOIR_LIMIT),
        currentFoirPercent: toPercent(existingEmi / monthlyIncome),
        foirLimitPercent: toPercent(FOIR_LIMIT),
        maxAffordableEmi: roundMoney(maxAffordableEmi(monthlyIncome, existingEmi)),
        maxEligibleAmount: hasRate ? getMaxEligibleAmount(effective, annualRate) : 0,
        requested,
        offer,
        tips: buildTips(effective),
        documents: [...DOCUMENTS[employmentType], ...LOAN_TYPES[loanType].documents, ...(coApplicant ? [CO_APPLICANT_DOCUMENT] : [])],
        advisory: ADVISORY[employmentType]
    };
};

module.exports = { evaluateLoan, getMaxEligibleAmount };
