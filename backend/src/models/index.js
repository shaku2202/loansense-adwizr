const { Sequelize } = require('sequelize');
const config = require('../config');
const defineUser = require('./user');
const defineLoanApplication = require('./loanApplication');

const sequelize = config.databaseUrl
    ? new Sequelize(config.databaseUrl, {
        dialect: 'postgres',
        logging: false,
        dialectOptions: { ssl: { require: true } }
    })
    : new Sequelize({ dialect: 'sqlite', storage: config.sqliteStorage, logging: false });

const User = defineUser(sequelize);
const LoanApplication = defineLoanApplication(sequelize);

User.hasMany(LoanApplication, { foreignKey: 'userId', onDelete: 'CASCADE' });
LoanApplication.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, LoanApplication };
