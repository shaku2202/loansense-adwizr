/**
 * Pure loan mathematics. No I/O.
 */
const { roundMoney } = require('../utils/format');

const monthlyRate = (annualRate) => annualRate / 12 / 100;

/** EMI = P x r x (1+r)^n / ((1+r)^n - 1). The result is not rounded. */
const calculateEmi = (principal, annualRate, months) => {
    const rate = monthlyRate(annualRate);
    if (rate === 0) {
        return principal / months;
    }
    const growth = (1 + rate) ** months;
    return (principal * rate * growth) / (growth - 1);
};

/** Inverse of the EMI formula: the largest principal a given EMI can repay. */
const calculatePrincipal = (emi, annualRate, months) => {
    if (emi <= 0) {
        return 0;
    }
    const rate = monthlyRate(annualRate);
    if (rate === 0) {
        return emi * months;
    }
    const growth = (1 + rate) ** months;
    return (emi * (growth - 1)) / (rate * growth);
};

/** The instalment actually paid, in whole paise. Affordability is judged on this figure. */
const monthlyInstalment = (principal, annualRate, months) => roundMoney(calculateEmi(principal, annualRate, months));

module.exports = { monthlyRate, calculateEmi, calculatePrincipal, monthlyInstalment };
