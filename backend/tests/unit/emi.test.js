const { calculateEmi, calculatePrincipal, monthlyRate } = require('../../src/engine/emi');

describe('monthlyRate', () => {
    it('converts an annual percentage to a monthly fraction', () => {
        expect(monthlyRate(12)).toBeCloseTo(0.01, 12);
    });
});

describe('calculateEmi', () => {
    it.each([
        [100000, 12, 12, 8884.88],
        [500000, 10.5, 36, 16251.22],
        [1000000, 12, 36, 33214.31],
        [1000000, 12, 60, 22244.45],
        [1000000, 14, 36, 34177.63]
    ])('principal %d at %d%% for %d months is %d', (principal, rate, months, expected) => {
        expect(calculateEmi(principal, rate, months)).toBeCloseTo(expected, 2);
    });

    it('splits the principal evenly when the rate is zero', () => {
        expect(calculateEmi(1200, 0, 12)).toBe(100);
    });
});

describe('calculatePrincipal', () => {
    it('is the inverse of calculateEmi', () => {
        const emi = calculateEmi(750000, 10.5, 48);
        expect(calculatePrincipal(emi, 10.5, 48)).toBeCloseTo(750000, 4);
    });

    it('returns zero when nothing can be paid', () => {
        expect(calculatePrincipal(0, 12, 36)).toBe(0);
        expect(calculatePrincipal(-500, 12, 36)).toBe(0);
    });

    it('handles a zero rate', () => {
        expect(calculatePrincipal(100, 0, 12)).toBe(1200);
    });
});
