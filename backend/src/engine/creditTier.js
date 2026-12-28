const { CREDIT_TIERS } = require('../constants/lendingPolicy');

const getCreditTier = (creditScore) => CREDIT_TIERS.find((tier) => creditScore >= tier.minScore);

/** The closest tier above the given score, or undefined when the score is already in the best tier. */
const getNextTier = (creditScore) => [...CREDIT_TIERS].reverse().find((tier) => tier.minScore > creditScore);

module.exports = { getCreditTier, getNextTier };
