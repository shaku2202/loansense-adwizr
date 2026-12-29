/**
 * Prompt construction, output checking and the fallback for the AI explanation.
 */
const { formatInr } = require('../utils/format');
const { LOAN_TYPES } = require('../constants/lendingPolicy');

const SYSTEM_PROMPT = [
    'You are a friendly loan advisor in India, explaining a loan decision to someone with no finance background.',
    'You receive a JSON object of facts. The decision is final and was made by a rule engine; never change or question it.',
    'Rules:',
    '1. Use only numbers that appear in the facts, written exactly as they appear. Never calculate, estimate or round.',
    '2. Speak directly to the person as "you". Use short sentences and everyday words.',
    '3. Never use the words FOIR, amortisation, underwriting or obligation. Say "share of your income going to EMIs".',
    '4. "summary" is 3 to 4 sentences explaining why the decision was reached, using their income, existing EMI, credit score and the new EMI when available.',
    '5. "tips" is a list with one string for each entry in facts.tips, in the same order. Rewrite each one in a warm, encouraging voice instead of copying it, and keep every number.',
    '6. Do not promise approval.',
    'Reply with JSON only: {"summary": string, "tips": string[]}'
].join('\n');

const buildFacts = (application, result) => ({
    decision: result.decision.replace(/_/g, ' ').toLowerCase(),
    reason: result.reason,
    monthlyIncome: formatInr(application.monthlyIncome),
    existingEmi: formatInr(application.existingEmi),
    creditScore: String(application.creditScore),
    employmentType: application.employmentType.replace(/_/g, '-').toLowerCase(),
    loanType: LOAN_TYPES[result.loanType].label.toLowerCase(),
    coApplicant: result.coApplicant && {
        counted: result.coApplicant.counted,
        monthlyIncome: formatInr(application.coApplicant.monthlyIncome),
        existingEmi: formatInr(application.coApplicant.existingEmi),
        combinedIncome: formatInr(result.coApplicant.combinedIncome),
        note: result.coApplicant.counted
            ? 'The co-applicant income and EMIs are included.'
            : `The co-applicant is not counted because their credit score is below ${result.coApplicant.minimumScore}.`
    },
    interestRateNote: result.isCustomRate ? `You chose this rate. The standard rate for your score is ${result.standardRate}%.` : null,
    loanAmount: formatInr(application.loanAmount),
    tenure: `${application.tenureMonths} months`,
    newEmi: result.requested ? formatInr(result.requested.emi) : null,
    interestRate: result.requested ? `${result.requested.annualRate}%` : null,
    shareOfIncomeGoingToEmis: result.requested ? `${result.foirPercent}%` : null,
    maximumShareAllowed: `${result.foirLimitPercent}%`,
    tips: result.tips.map((tip) => tip.detail)
});

const extractNumbers = (text) => (text.match(/\d[\d,]*(\.\d+)?/g) || []).map((number) => Number(number.replace(/,/g, '')));

/** Accepts the model output only when its shape is right and it invents no numbers. */
const isTrustworthy = (output, facts) => {
    const hasShape = typeof output?.summary === 'string'
        && output.summary.trim().length > 0
        && Array.isArray(output.tips)
        && output.tips.length === facts.tips.length
        && output.tips.every((tip) => typeof tip === 'string' && tip.trim().length > 0);
    if (!hasShape) {
        return false;
    }
    const allowed = new Set(extractNumbers(JSON.stringify(facts)));
    return extractNumbers([output.summary, ...output.tips].join(' ')).every((number) => allowed.has(number));
};

const buildFallback = (facts) => {
    const emiSentence = facts.newEmi
        ? ` The new EMI would be ${facts.newEmi} a month at ${facts.interestRate} interest.`
        : '';
    const extra = [facts.coApplicant?.note, facts.interestRateNote].filter(Boolean).map((note) => ` ${note}`).join('');
    return {
        summary: `${facts.reason} You told us you earn ${facts.monthlyIncome} a month and already pay ${facts.existingEmi} in EMIs.${emiSentence}${extra}`,
        tips: facts.tips
    };
};

module.exports = { SYSTEM_PROMPT, buildFacts, isTrustworthy, buildFallback };
