const { getCreditTier, getNextTier } = require('../../src/engine/creditTier');

describe('getCreditTier boundaries', () => {
    it.each([
        [300, 'POOR', null],
        [649, 'POOR', null],
        [650, 'FAIR', 14],
        [699, 'FAIR', 14],
        [700, 'GOOD', 12],
        [749, 'GOOD', 12],
        [750, 'EXCELLENT', 10.5],
        [900, 'EXCELLENT', 10.5]
    ])('score %d is %s', (score, key, rate) => {
        expect(getCreditTier(score)).toMatchObject({ key, annualRate: rate });
    });
});

describe('getNextTier', () => {
    it.each([
        [500, 650],
        [650, 700],
        [720, 750]
    ])('from %d is %d', (score, next) => {
        expect(getNextTier(score).minScore).toBe(next);
    });

    it('is undefined in the best tier', () => {
        expect(getNextTier(750)).toBeUndefined();
    });
});
