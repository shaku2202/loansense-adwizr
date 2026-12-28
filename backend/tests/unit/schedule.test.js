const { buildSchedule } = require('../../src/engine/schedule');

describe.each([
    [500000, 10.5, 36],
    [1000000, 12, 60],
    [50000, 14, 6],
    [5000000, 14, 84]
])('schedule for %d at %d%% over %d months', (principal, rate, months) => {
    const schedule = buildSchedule(principal, rate, months);

    it('has one row per month and closes at zero', () => {
        expect(schedule.rows).toHaveLength(months);
        expect(schedule.rows[months - 1].closingBalance).toBe(0);
    });

    it('chains balances and splits each EMI into principal and interest', () => {
        schedule.rows.forEach((row, index) => {
            expect(row.principal + row.interest).toBeCloseTo(row.emi, 2);
            expect(row.openingBalance - row.principal).toBeCloseTo(row.closingBalance, 2);
            if (index > 0) {
                expect(row.openingBalance).toBe(schedule.rows[index - 1].closingBalance);
            }
        });
    });

    it('has totals that agree with the rows', () => {
        const paid = schedule.rows.reduce((sum, row) => sum + row.emi, 0);
        expect(paid).toBeCloseTo(schedule.totalRepayment, 1);
        expect(schedule.totalRepayment).toBeCloseTo(principal + schedule.totalInterest, 2);
    });
});
