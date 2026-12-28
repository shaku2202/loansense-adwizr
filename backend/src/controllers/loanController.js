const handleRequest = require('./handleRequest');
const loanBusiness = require('../business/loanBusiness');
const { validateApplication, validateComparison } = require('../validators/loanValidator');

const checkEligibilityController = (request, response) => handleRequest('checkEligibilityController', request, response, loanBusiness.checkEligibilityBusiness, validateApplication);

const explainDecisionController = (request, response) => handleRequest('explainDecisionController', request, response, loanBusiness.explainDecisionBusiness, validateApplication);

const compareScenariosController = (request, response) => handleRequest('compareScenariosController', request, response, loanBusiness.compareScenariosBusiness, validateComparison);

const saveApplicationController = (request, response) => handleRequest(
    'saveApplicationController',
    request,
    response,
    (application) => loanBusiness.saveApplicationBusiness(request.user.userId, application),
    validateApplication
);

const getHistoryController = (request, response) => handleRequest('getHistoryController', request, response, () => loanBusiness.getHistoryBusiness(request.user.userId));

const getAllApplicationsController = (request, response) => handleRequest('getAllApplicationsController', request, response, loanBusiness.getAllApplicationsBusiness);

module.exports = {
    checkEligibilityController,
    explainDecisionController,
    compareScenariosController,
    saveApplicationController,
    getHistoryController,
    getAllApplicationsController
};
