const { LoanApplication, User } = require('../models');

const HISTORY_LIMIT = 50;
const REVIEW_LIMIT = 200;

const createApplication = (record) => LoanApplication.create(record);

const findApplicationsByUser = (userId) => LoanApplication.findAll({
    where: { userId },
    order: [['createdAt', 'DESC']],
    limit: HISTORY_LIMIT,
    raw: true
});

const findAllApplications = () => LoanApplication.findAll({
    include: [{ model: User, attributes: ['name'] }],
    order: [['createdAt', 'DESC']],
    limit: REVIEW_LIMIT
});

module.exports = { createApplication, findApplicationsByUser, findAllApplications };
