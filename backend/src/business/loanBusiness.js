const { evaluateLoan } = require('../engine/eligibility');
const { sendResponse, getCatchErrorMessage } = require('../utils/sendResponse');
const { STATUS_CODE } = require('../constants/statusCodes');
const { SYSTEM_PROMPT, buildFacts, isTrustworthy, buildFallback } = require('./explanationPrompt');
const llmService = require('../services/llmService');
const loanService = require('../services/loanService');

const checkEligibilityBusiness = async (application) => {
    try {
        const data = evaluateLoan(application);
        return sendResponse([STATUS_CODE.SUCCESS, { code: '5001', data }, 'checkEligibilityBusiness']);
    } catch (error) {
        return getCatchErrorMessage('checkEligibilityBusiness', error);
    }
};

const explainDecisionBusiness = async (application) => {
    try {
        // The decision is recomputed here so that the client cannot feed made-up figures to the model.
        const facts = buildFacts(application, evaluateLoan(application));
        let explanation = { ...buildFallback(facts), source: 'TEMPLATE' };
        try {
            const output = await llmService.generateJson({ systemPrompt: SYSTEM_PROMPT, userPrompt: JSON.stringify(facts) });
            if (isTrustworthy(output, facts)) {
                explanation = { summary: output.summary, tips: output.tips, source: 'AI' };
            } else {
                console.warn('[explainDecisionBusiness] Model output rejected by the number check.');
            }
        } catch (error) {
            console.warn(`[explainDecisionBusiness] ${error.message}`);
        }
        return sendResponse([STATUS_CODE.SUCCESS, { code: '5002', data: explanation }, 'explainDecisionBusiness']);
    } catch (error) {
        return getCatchErrorMessage('explainDecisionBusiness', error);
    }
};

const compareScenariosBusiness = async ({ first, second }) => {
    try {
        const data = { first: evaluateLoan(first), second: evaluateLoan(second), cheaper: null };
        if (data.first.offer && data.second.offer) {
            const difference = data.first.offer.totalInterest - data.second.offer.totalInterest;
            if (difference !== 0) {
                data.cheaper = difference < 0 ? 'first' : 'second';
            }
        }
        return sendResponse([STATUS_CODE.SUCCESS, { code: '5003', data }, 'compareScenariosBusiness']);
    } catch (error) {
        return getCatchErrorMessage('compareScenariosBusiness', error);
    }
};

const saveApplicationBusiness = async (userId, application) => {
    try {
        const result = evaluateLoan(application);
        const record = await loanService.createApplication({
            ...application,
            userId,
            decision: result.decision,
            annualRate: result.requested?.annualRate ?? null,
            emi: result.requested?.emi ?? null,
            foirPercent: result.foirPercent
        });
        const data = { applicationId: record.applicationId };
        return sendResponse([STATUS_CODE.CREATED, { code: '5006', data }, 'saveApplicationBusiness']);
    } catch (error) {
        return getCatchErrorMessage('saveApplicationBusiness', error);
    }
};

const getHistoryBusiness = async (userId) => {
    try {
        const data = await loanService.findApplicationsByUser(userId);
        return sendResponse([STATUS_CODE.SUCCESS, { code: '5007', data }, 'getHistoryBusiness']);
    } catch (error) {
        return getCatchErrorMessage('getHistoryBusiness', error);
    }
};

const getAllApplicationsBusiness = async () => {
    try {
        const records = await loanService.findAllApplications();
        const data = records.map((record) => {
            const { User: user, userId, ...application } = record.get({ plain: true });
            return { ...application, applicantName: user?.name ?? '' };
        });
        return sendResponse([STATUS_CODE.SUCCESS, { code: '5008', data }, 'getAllApplicationsBusiness']);
    } catch (error) {
        return getCatchErrorMessage('getAllApplicationsBusiness', error);
    }
};

module.exports = {
    checkEligibilityBusiness,
    explainDecisionBusiness,
    compareScenariosBusiness,
    saveApplicationBusiness,
    getHistoryBusiness,
    getAllApplicationsBusiness
};
