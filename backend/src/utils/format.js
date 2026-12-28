/**
 * Rounds to two decimals (paise) without floating point drift.
 */
const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

const formatInr = (value) => `₹${Math.round(value).toLocaleString('en-IN')}`;

const toPercent = (ratio) => Math.round(ratio * 1000) / 10;

/** Like toPercent, but never rounds a ratio that breaks the limit down onto the limit itself. */
const toFoirPercent = (ratio, limit) => (ratio > limit + 1e-12 && toPercent(ratio) <= toPercent(limit) ? toPercent(limit) + 0.01 : toPercent(ratio));

module.exports = { roundMoney, formatInr, toPercent, toFoirPercent };
