const { calculateEmi, monthlyRate } = require('./emi');
const { roundMoney } = require('../utils/format');

/**
 * Month by month amortisation. Every row is rounded to paise and the final
 * instalment absorbs the rounding difference so the loan closes at exactly zero.
 */
const buildSchedule = (principal, annualRate, months) => {
    const rate = monthlyRate(annualRate);
    const emi = roundMoney(calculateEmi(principal, annualRate, months));
    const rows = [];
    let balance = principal;

    for (let month = 1; month <= months; month += 1) {
        const interest = roundMoney(balance * rate);
        const isLastMonth = month === months;
        const principalPart = isLastMonth ? balance : roundMoney(emi - interest);
        const closingBalance = roundMoney(balance - principalPart);

        rows.push({
            month,
            openingBalance: balance,
            emi: isLastMonth ? roundMoney(principalPart + interest) : emi,
            principal: principalPart,
            interest,
            closingBalance
        });
        balance = closingBalance;
    }

    const totalInterest = roundMoney(rows.reduce((sum, row) => sum + row.interest, 0));
    return {
        emi,
        totalInterest,
        totalRepayment: roundMoney(principal + totalInterest),
        rows
    };
};

module.exports = { buildSchedule };
