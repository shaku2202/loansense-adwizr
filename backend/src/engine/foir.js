const { FOIR_LIMIT } = require('../constants/lendingPolicy');

// Absorbs binary floating point noise only; it is far smaller than one paisa of EMI.
const TOLERANCE = 1e-12;

/** Fixed Obligation to Income Ratio as a fraction, for example 0.46 for 46%. */
const calculateFoir = (existingEmi, newEmi, monthlyIncome) => (existingEmi + newEmi) / monthlyIncome;

const isWithinFoirLimit = (foir) => foir <= FOIR_LIMIT + TOLERANCE;

/** Highest new EMI that keeps total obligations within the FOIR limit. */
const maxAffordableEmi = (monthlyIncome, existingEmi) => Math.max(0, monthlyIncome * FOIR_LIMIT - existingEmi);

module.exports = { calculateFoir, isWithinFoirLimit, maxAffordableEmi };
