const { User } = require('../models');

const findUserByEmail = (email) => User.findOne({ where: { email }, raw: true });

const createUser = (user) => User.create(user);

module.exports = { findUserByEmail, createUser };
