const { DataTypes } = require('sequelize');

const defineLoanApplication = (sequelize) => sequelize.define('LoanApplication', {
    applicationId: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    userId: { type: DataTypes.UUID, allowNull: false },
    monthlyIncome: { type: DataTypes.DOUBLE, allowNull: false },
    existingEmi: { type: DataTypes.DOUBLE, allowNull: false },
    creditScore: { type: DataTypes.INTEGER, allowNull: false },
    employmentType: { type: DataTypes.STRING(20), allowNull: false },
    loanAmount: { type: DataTypes.DOUBLE, allowNull: false },
    tenureMonths: { type: DataTypes.INTEGER, allowNull: false },
    loanType: { type: DataTypes.STRING(20), allowNull: true, defaultValue: 'PERSONAL' },
    interestRate: { type: DataTypes.DOUBLE },
    coApplicant: { type: DataTypes.JSON },
    decision: { type: DataTypes.STRING(30), allowNull: false },
    annualRate: { type: DataTypes.DOUBLE },
    emi: { type: DataTypes.DOUBLE },
    foirPercent: { type: DataTypes.DOUBLE, allowNull: false }
});

module.exports = defineLoanApplication;
