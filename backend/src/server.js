const app = require('./app');
const config = require('./config');
const { sequelize, LoanApplication } = require('./models');
const addMissingColumns = require('./models/addMissingColumns');
const { ensureReviewerAccount } = require('./business/authBusiness');

const start = async () => {
    await sequelize.sync();
    await addMissingColumns(sequelize, LoanApplication);
    await ensureReviewerAccount();
    app.listen(config.port, () => {
        console.log(`LoanSense API on http://localhost:${config.port} (docs at /api-docs)`);
    });
};

start().catch((error) => {
    console.error('Failed to start the server.', error);
    process.exit(1);
});
