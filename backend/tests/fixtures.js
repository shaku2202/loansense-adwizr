const application = (overrides = {}) => ({
    monthlyIncome: 100000,
    existingEmi: 0,
    creditScore: 780,
    employmentType: 'SALARIED',
    loanAmount: 500000,
    tenureMonths: 36,
    ...overrides
});

module.exports = { application };
