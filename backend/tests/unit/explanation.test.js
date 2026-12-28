jest.mock('../../src/services/llmService');

const llmService = require('../../src/services/llmService');
const { explainDecisionBusiness } = require('../../src/business/loanBusiness');
const { buildFacts, isTrustworthy } = require('../../src/business/explanationPrompt');
const { evaluateLoan } = require('../../src/engine/eligibility');
const { application } = require('../fixtures');

const input = application({
    monthlyIncome: 60000, existingEmi: 6000, creditScore: 720, loanAmount: 1000000
});
const facts = buildFacts(input, evaluateLoan(input));
const goodOutput = {
    summary: `You earn ${facts.monthlyIncome} and the new EMI is ${facts.newEmi}.`,
    tips: facts.tips
};

beforeEach(() => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
});

describe('explanation facts', () => {
    it('carry the user numbers, pre-formatted', () => {
        expect(facts).toMatchObject({
            monthlyIncome: '₹60,000', existingEmi: '₹6,000', creditScore: '720', shareOfIncomeGoingToEmis: '65.4%'
        });
    });
});

describe('number check', () => {
    it('accepts text that only repeats known numbers', () => {
        expect(isTrustworthy(goodOutput, facts)).toBe(true);
    });

    it.each([
        ['an invented number', { ...goodOutput, summary: 'You could get ₹9,99,999.' }],
        ['a missing tip', { ...goodOutput, tips: [] }],
        ['an empty summary', { ...goodOutput, summary: ' ' }],
        ['no output', null]
    ])('rejects %s', (label, output) => {
        expect(isTrustworthy(output, facts)).toBe(false);
    });
});

describe('explainDecisionBusiness', () => {
    it('returns the model text when it passes the check', async () => {
        llmService.generateJson.mockResolvedValue(goodOutput);
        const response = await explainDecisionBusiness(input);
        expect(response.data).toEqual({ ...goodOutput, source: 'AI' });
    });

    it.each([
        ['the model invents numbers', () => Promise.resolve({ summary: 'Earn 12345 more.', tips: facts.tips })],
        ['the model call fails', () => Promise.reject(new Error('quota'))]
    ])('falls back to the template when %s', async (label, implementation) => {
        llmService.generateJson.mockImplementation(implementation);
        const response = await explainDecisionBusiness(input);
        expect(response.data.source).toBe('TEMPLATE');
        expect(response.data.summary).toContain('₹60,000');
        expect(response.data.tips).toEqual(facts.tips);
    });
});
