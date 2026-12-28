/**
 * The underwriting decision. Pure functions only: no HTTP, database or LLM code.
 */
const { DECISION, FOIR_LIMIT, LIMITS, CREDIT_TIERS, DOCUMENTS, ADVISORY } = require('../constants/lendingPolicy');
const reasons = require('../constants/decisionReasons.json');
const fillTemplate = require('../utils/fillTemplate');
const { roundMoney, toPercent, toFoirPercent } = require('../utils/format');
const { monthlyInstalment, calculatePrincipal } = require('./emi');
const { calculateFoir, isWithinFoirLimit, maxAffordableEmi } = require('./foir');
const { getCreditTier } = require('./creditTier');
const { buildSchedule } = require('./schedule');
const { buildTips } = require('./tips');

const MINIMUM_ELIGIBLE_SCORE = Math.min(...CREDIT_TIERS.filter((tier) => tier.annualRate !== null).map((tier) => tier.minScore));

const REASON_BY_TIER = { EXCELLENT: 'SCORE_EXCELLENT', GOOD: 'SCORE_GOOD', FAIR: 'SCORE_FAIR' };

/** Largest loan, rounded down to the nearest thousand, that passes the FOIR check. */
const getMaxEligibleAmount = ({ monthlyIncome, existingEmi, tenureMonths }, annualRate) => {
    const principal = calculatePrincipal(maxAffordableEmi(monthlyIncome, existingEmi), annualRate, tenureMonths);
    const rounded = Math.floor(principal / 1000) * 1000;
    if (rounded < LIMITS.loanAmount.min) {
        return 0;
    }
    return Math.min(rounded, LIMITS.loanAmount.max);
};

const evaluateLoan = (application) => {
    const { monthlyIncome, existingEmi, creditScore, employmentType, loanAmount, tenureMonths } = application;
    const tier = getCreditTier(creditScore);
    const hasRate = tier.annualRate !== null;
    const newEmi = hasRate ? monthlyInstalment(loanAmount, tier.annualRate, tenureMonths) : 0;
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
    const schedule = hasRate ? buildSchedule(loanAmount, tier.annualRate, tenureMonths) : null;
    const offer = isDeclined
        ? null
        : {
            approvedAmount: loanAmount,
            annualRate: tier.annualRate,
            tenureMonths,
            emi: schedule.emi,
            totalInterest: schedule.totalInterest,
            totalRepayment: schedule.totalRepayment,
            schedule: schedule.rows
        };

    // Figures for the loan as requested, shown even when it is declined.
    const requested = hasRate
        ? { annualRate: tier.annualRate, emi: schedule.emi, totalInterest: schedule.totalInterest, totalRepayment: schedule.totalRepayment }
        : null;

    return {
        decision,
        reasonCode,
        reason: fillTemplate(reasons[reasonCode], {
            creditScore,
            minimumScore: MINIMUM_ELIGIBLE_SCORE,
            foirPercent: toFoirPercent(foir, FOIR_LIMIT),
            foirLimitPercent: toPercent(FOIR_LIMIT)
        }),
        creditTier: tier.key,
        // For scores without a rate, this is the share taken by existing EMIs only.
        foirPercent: toFoirPercent(foir, FOIR_LIMIT),
        currentFoirPercent: toPercent(existingEmi / monthlyIncome),
        foirLimitPercent: toPercent(FOIR_LIMIT),
        maxAffordableEmi: roundMoney(maxAffordableEmi(monthlyIncome, existingEmi)),
        maxEligibleAmount: hasRate ? getMaxEligibleAmount(application, tier.annualRate) : 0,
        requested,
        offer,
        tips: buildTips(application),
        documents: DOCUMENTS[employmentType],
        advisory: ADVISORY[employmentType]
    };
};

module.exports = { evaluateLoan, getMaxEligibleAmount };
