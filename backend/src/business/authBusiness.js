const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userService = require('../services/userService');
const { USER_ROLE } = require('../models/user');
const { sendResponse, getCatchErrorMessage } = require('../utils/sendResponse');
const { STATUS_CODE } = require('../constants/statusCodes');

const SALT_ROUNDS = 10;

const createSession = ({ userId, name, email, role }) => ({
    token: jwt.sign({ userId, role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn }),
    user: { name, email, role }
});

const duplicateEmail = () => sendResponse([STATUS_CODE.CONFLICT, { code: '1023', field: 'email' }, 'signupBusiness']);

const signupBusiness = async ({ name, email, password }) => {
    try {
        if (await userService.findUserByEmail(email)) {
            return duplicateEmail();
        }
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
        const user = await userService.createUser({ name, email, passwordHash, role: USER_ROLE.USER });
        return sendResponse([STATUS_CODE.CREATED, { code: '5004', data: createSession(user) }, 'signupBusiness']);
    } catch (error) {
        // Two simultaneous signups can both pass the lookup; the unique index catches the second.
        if (error.name === 'SequelizeUniqueConstraintError') {
            return duplicateEmail();
        }
        return getCatchErrorMessage('signupBusiness', error);
    }
};

const loginBusiness = async ({ email, password }) => {
    try {
        const user = await userService.findUserByEmail(email);
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return sendResponse([STATUS_CODE.UNAUTHORIZED, { code: '1024' }, 'loginBusiness']);
        }
        return sendResponse([STATUS_CODE.SUCCESS, { code: '5005', data: createSession(user) }, 'loginBusiness']);
    } catch (error) {
        return getCatchErrorMessage('loginBusiness', error);
    }
};

/** Creates the read-only reviewer account from environment variables, when they are set. */
const ensureReviewerAccount = async () => {
    const { reviewerEmail, reviewerPassword } = config;
    if (!reviewerEmail || !reviewerPassword || (await userService.findUserByEmail(reviewerEmail))) {
        return;
    }
    const passwordHash = await bcrypt.hash(reviewerPassword, SALT_ROUNDS);
    await userService.createUser({ name: 'Reviewer', email: reviewerEmail, passwordHash, role: USER_ROLE.REVIEWER });
};

module.exports = { signupBusiness, loginBusiness, ensureReviewerAccount };
