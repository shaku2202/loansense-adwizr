/**
 * Builds quantified improvement tips. Every number shown to the user is computed here,
 * so the LLM only has to phrase them.
 */
const {
    CREDIT_TIERS, FOIR_LIMIT, LOAN_TYPES, DEFAULT_LOAN_TYPE
} = require('../constants/lendingPolicy');
const { calculateEmi, calculatePrincipal, monthlyInstalment } = require('./emi');
const { calculateFoir, isWithinFoirLimit, maxAffordableEmi } = require('./foir');
const { getCreditTier, getNextTier } = require('./creditTier');
const { formatInr, toFoirPercent } = require('../utils/format');

const MIN_TIPS = 2;
const MAX_TIPS = 3;
const limitsFor = (application) => LOAN_TYPES[application.loanType || DEFAULT_LOAN_TYPE];
const LOWEST_RATE_TIER_WITH_OFFER = [...CREDIT_TIERS].reverse().find((tier) => tier.annualRate !== null);

const totalInterestFor = (principal, annualRate, months) => calculateEmi(principal, annualRate, months) * months - principal;

const foirFor = (application, annualRate, overrides = {}) => {
    const { monthlyIncome, existingEmi, loanAmount, tenureMonths } = { ...application, ...overrides };
    return calculateFoir(existingEmi, monthlyInstalment(loanAmount, annualRate, tenureMonths), monthlyIncome);
};

const resultText = (foir) => (isWithinFoirLimit(foir) ? 'which is within the limit' : 'which is still above the limit');

const closeExistingEmiTip = (application, annualRate) => {
    const { existingEmi } = application;
    if (existingEmi <= 0) {
        return null;
    }
    const before = foirFor(application, annualRate);
    const after = foirFor(application, annualRate, { existingEmi: 0 });
    return {
        type: 'CLOSE_EXISTING_EMI',
        title: 'Clear your existing EMIs first',
        detail: `Paying off ${application.isJoint ? 'the combined' : 'your'} ${formatInr(existingEmi)} monthly EMI before applying would bring the share of income going to EMIs from ${toFoirPercent(before, FOIR_LIMIT)}% to ${toFoirPercent(after, FOIR_LIMIT)}%, ${resultText(after)}.`
    };
};

const extendTenureTip = (application, annualRate) => {
    const { loanAmount, tenureMonths } = application;
    for (let months = tenureMonths + 1; months <= limitsFor(application).tenureMonths.max; months += 1) {
        const foir = foirFor(application, annualRate, { tenureMonths: months });
        if (isWithinFoirLimit(foir)) {
            const emi = calculateEmi(loanAmount, annualRate, months);
            const extraInterest = totalInterestFor(loanAmount, annualRate, months) - totalInterestFor(loanAmount, annualRate, tenureMonths);
            return {
                type: 'EXTEND_TENURE',
                title: 'Repay over a longer period',
                detail: `Taking ${months} months instead of ${tenureMonths} lowers the EMI to ${formatInr(emi)} and brings the share of income going to EMIs to ${toFoirPercent(foir, FOIR_LIMIT)}%. You would pay ${formatInr(extraInterest)} more interest.`
            };
        }
    }
    return null;
};

const reduceAmountTip = (application, annualRate) => {
    const { monthlyIncome, existingEmi, loanAmount, tenureMonths } = application;
    const principal = calculatePrincipal(maxAffordableEmi(monthlyIncome, existingEmi), annualRate, tenureMonths);
    const amount = Math.floor(principal / 1000) * 1000;
    if (amount < limitsFor(application).loanAmount.min || amount >= loanAmount) {
        return null;
    }
    return {
        type: 'REDUCE_AMOUNT',
        title: 'Ask for a smaller amount',
        detail: `A loan of ${formatInr(amount)} instead of ${formatInr(loanAmount)} over ${tenureMonths} months has an EMI of ${formatInr(calculateEmi(amount, annualRate, tenureMonths))}, which is within the limit.`
    };
};

const improveScoreTip = (application) => {
    const { creditScore, loanAmount, tenureMonths } = application;
    const nextTier = getNextTier(creditScore);
    if (!nextTier) {
        return null;
    }
    const currentRate = getCreditTier(creditScore).annualRate;
    const emi = calculateEmi(loanAmount, nextTier.annualRate, tenureMonths);
    const points = nextTier.minScore - creditScore;
    const base = `Raising your credit score by ${points} points to ${nextTier.minScore}`;
    const detail = currentRate === null
        ? `${base} makes you eligible to be considered, at ${nextTier.annualRate}% interest with an EMI of ${formatInr(emi)}.`
        : `${base} lowers your standard interest rate from ${currentRate}% to ${nextTier.annualRate}% and saves ${formatInr(totalInterestFor(loanAmount, currentRate, tenureMonths) - totalInterestFor(loanAmount, nextTier.annualRate, tenureMonths))} in interest.`;
    return { type: 'IMPROVE_SCORE', title: `Reach a credit score of ${nextTier.minScore}`, detail };
};

const reachBestScoreTip = (application) => {
    const best = CREDIT_TIERS[0];
    const { creditScore, loanAmount, tenureMonths } = application;
    const nextTier = getNextTier(creditScore);
    if (!nextTier || nextTier.minScore === best.minScore) {
        return null;
    }
    return {
        type: 'REACH_BEST_SCORE',
        title: `Aim for ${best.minScore} for the best rate`,
        detail: `At ${best.minScore} or higher the rate is ${best.annualRate}%, giving an EMI of ${formatInr(calculateEmi(loanAmount, best.annualRate, tenureMonths))} for this loan.`
    };
};

const shortenTenureTip = (application, annualRate) => {
    const { loanAmount, tenureMonths } = application;
    const months = tenureMonths - 12;
    if (months < limitsFor(application).tenureMonths.min) {
        return null;
    }
    const foir = foirFor(application, annualRate, { tenureMonths: months });
    if (!isWithinFoirLimit(foir)) {
        return null;
    }
    const saved = totalInterestFor(loanAmount, annualRate, tenureMonths) - totalInterestFor(loanAmount, annualRate, months);
    return {
        type: 'SHORTEN_TENURE',
        title: 'Repay faster and save interest',
        detail: `Repaying in ${months} months instead of ${tenureMonths} raises the EMI to ${formatInr(calculateEmi(loanAmount, annualRate, months))} but saves ${formatInr(saved)} in interest.`
    };
};

const raiseIncomeTip = (application, annualRate) => {
    const { monthlyIncome, existingEmi, loanAmount, tenureMonths } = application;
    const needed = Math.ceil((existingEmi + monthlyInstalment(loanAmount, annualRate, tenureMonths)) / FOIR_LIMIT / 100) * 100;
    return {
        type: 'RAISE_INCOME',
        title: 'Add more income to the application',
        detail: application.isJoint
            ? `This loan fits a combined monthly income of ${formatInr(needed)} or more, which is ${formatInr(needed - monthlyIncome)} above what you both earn.`
            : `This loan fits a monthly income of ${formatInr(needed)} or more, which is ${formatInr(needed - monthlyIncome)} above yours. A co-applicant who earns can help close the gap.`
    };
};

const affordableEmiTip = (application) => {
    const { monthlyIncome, existingEmi } = application;
    const room = maxAffordableEmi(monthlyIncome, existingEmi);
    const detail = room > 0
        ? `With your income of ${formatInr(monthlyIncome)} and existing EMIs of ${formatInr(existingEmi)}, a new EMI of up to ${formatInr(room)} fits the limit.`
        : `Your existing EMIs of ${formatInr(existingEmi)} already use the whole limit. Bring them well below ${formatInr(monthlyIncome * FOIR_LIMIT)} before taking a new loan.`;
    return { type: 'AFFORDABLE_EMI', title: 'Know the EMI you can take', detail };
};

const keepRoomTip = (application, annualRate) => {
    const { monthlyIncome, existingEmi, loanAmount, tenureMonths } = application;
    const room = maxAffordableEmi(monthlyIncome, existingEmi) - monthlyInstalment(loanAmount, annualRate, tenureMonths);
    return {
        type: 'KEEP_ROOM',
        title: 'Avoid new EMIs until the loan is paid out',
        detail: `After this loan you have room for only ${formatInr(Math.max(0, room))} more in monthly EMIs before reaching the limit.`
    };
};

const buildTips = (application) => {
    const tier = getCreditTier(application.creditScore);
    // Below the minimum score, affordability is assessed at the rate of the first eligible tier.
    const annualRate = tier.annualRate === null ? LOWEST_RATE_TIER_WITH_OFFER.annualRate : (application.interestRate ?? tier.annualRate);
    const isAffordable = isWithinFoirLimit(foirFor(application, annualRate));

    let tips;
    if (tier.annualRate === null) {
        tips = [
            improveScoreTip(application),
            ...(isAffordable
                ? [reachBestScoreTip(application)]
                : [closeExistingEmiTip(application, annualRate), reduceAmountTip(application, annualRate), raiseIncomeTip(application, annualRate)])
        ];
    } else if (!isAffordable) {
        tips = [
            closeExistingEmiTip(application, annualRate),
            reduceAmountTip(application, annualRate),
            extendTenureTip(application, annualRate),
            improveScoreTip(application),
            raiseIncomeTip(application, annualRate),
            affordableEmiTip(application)
        ];
    } else {
        tips = [improveScoreTip(application), reachBestScoreTip(application), shortenTenureTip(application, annualRate)];
    }
    const useful = tips.filter(Boolean);
    if (useful.length < MIN_TIPS && isAffordable) {
        useful.push(keepRoomTip(application, annualRate));
    }
    return useful.slice(0, MAX_TIPS);
};

module.exports = { buildTips };
