const { CREDIT_TIERS } = require('../constants/lendingPolicy');

const MINIMUM_ELIGIBLE_SCORE = Math.min(...CREDIT_TIERS.filter((tier) => tier.annualRate !== null).map((tier) => tier.minScore));

/**
 * A co-applicant adds their income and EMIs only when their own score is good enough to be lent to.
 * The interest rate always follows the main applicant's score.
 */
const combineApplicants = (application) => {
    const { coApplicant, monthlyIncome, existingEmi } = application;
    if (!coApplicant) {
        return { effective: application, coApplicant: null };
    }
    const counted = coApplicant.creditScore >= MINIMUM_ELIGIBLE_SCORE;
    const combinedIncome = counted ? monthlyIncome + coApplicant.monthlyIncome : monthlyIncome;
    const combinedEmi = counted ? existingEmi + coApplicant.existingEmi : existingEmi;
    return {
        effective: { ...application, monthlyIncome: combinedIncome, existingEmi: combinedEmi, isJoint: counted },
        coApplicant: {
            counted, combinedIncome, combinedEmi, minimumScore: MINIMUM_ELIGIBLE_SCORE
        }
    };
};

module.exports = { combineApplicants, MINIMUM_ELIGIBLE_SCORE };
