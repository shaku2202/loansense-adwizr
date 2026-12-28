const { calculateFoir, isWithinFoirLimit, maxAffordableEmi } = require('../../src/engine/foir');
const { toFoirPercent } = require('../../src/utils/format');

describe('FOIR', () => {
    it('adds existing and new EMIs and divides by income', () => {
        expect(calculateFoir(6000, 17000, 50000)).toBeCloseTo(0.46, 12);
    });

    it.each([
        [0.4999, true],
        [0.5, true],
        [0.500001, false],
        [0.51, false]
    ])('%d within limit: %s', (foir, expected) => {
        expect(isWithinFoirLimit(foir)).toBe(expected);
    });

    it('tolerates floating point noise at exactly 50%', () => {
        expect(isWithinFoirLimit(calculateFoir(0.1 + 0.2, 0.2, 1))).toBe(true);
    });

    it('never returns a negative affordable EMI', () => {
        expect(maxAffordableEmi(50000, 40000)).toBe(0);
        expect(maxAffordableEmi(50000, 0)).toBe(25000);
    });

    it('never displays a breach as exactly the limit', () => {
        expect(toFoirPercent(0.500001, 0.5)).toBeCloseTo(50.01, 2);
        expect(toFoirPercent(0.5, 0.5)).toBe(50);
    });
});
