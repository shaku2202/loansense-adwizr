const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const config = require('./config');
const loanRoute = require('./routes/loanRoute');
const authRoute = require('./routes/authRoute');
const { ROUTES } = require('./routes/routePaths');
const writeJson = require('./utils/writeJson');
const { sendResponse, getCatchErrorMessage } = require('./utils/sendResponse');
const { STATUS_CODE } = require('./constants/statusCodes');

const swaggerDocument = YAML.parse(fs.readFileSync(path.join(__dirname, 'swagger/swagger.yaml'), 'utf8'));

const app = express();

// Required for correct client IPs behind the hosting provider's proxy (used by rate limiting).
app.set('trust proxy', 1);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use(helmet());
app.use(cors({ origin: config.corsOrigins }));
app.use(express.json({ limit: '10kb' }));

app.get(`/api/v1${ROUTES.HEALTH}`, (request, response) => writeJson(
    response,
    sendResponse([STATUS_CODE.SUCCESS, { code: '5009' }, 'health']),
    STATUS_CODE.SUCCESS
));
app.use('/api/v1', loanRoute);
app.use('/api/v1', authRoute);

app.use((request, response) => writeJson(
    response,
    sendResponse([STATUS_CODE.NOT_FOUND, { code: '1028' }, 'notFound']),
    STATUS_CODE.NOT_FOUND
));

// Express needs all four arguments to treat this as an error handler.
app.use((error, request, response, next) => {
    const failure = error.type === 'entity.parse.failed' || error.type === 'entity.too.large'
        ? sendResponse([STATUS_CODE.BAD_REQUESTS, { code: '1019' }, 'bodyParser'])
        : getCatchErrorMessage('app', error);
    writeJson(response, failure, failure.status);
});

module.exports = app;
