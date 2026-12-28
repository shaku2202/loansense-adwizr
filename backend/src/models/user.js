const { DataTypes } = require('sequelize');

const USER_ROLE = Object.freeze({ USER: 'USER', REVIEWER: 'REVIEWER' });

const defineUser = (sequelize) => sequelize.define('User', {
    userId: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(60), allowNull: false },
    email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING(20), allowNull: false, defaultValue: USER_ROLE.USER }
});

module.exports = defineUser;
module.exports.USER_ROLE = USER_ROLE;
