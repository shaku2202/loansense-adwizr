const request = require('supertest');
const app = require('../../src/app');
const { sequelize } = require('../../src/models');
const { ensureReviewerAccount } = require('../../src/business/authBusiness');
const { application } = require('../fixtures');

const api = '/api/v1';
const account = { name: 'Asha Verma', email: 'asha@example.com', password: 'Passw0rd1' };

beforeAll(async () => {
    await sequelize.sync({ force: true });
    await ensureReviewerAccount();
    jest.spyOn(console, 'warn').mockImplementation(() => {});
});

afterAll(() => sequelize.close());

const signup = async (overrides = {}) => (await request(app).post(`${api}/auth/signup`).send({ ...account, ...overrides })).body;

describe('loan APIs', () => {
    let token;
    const post = (path) => request(app).post(`${api}${path}`).set('Authorization', `Bearer ${token}`);

    beforeAll(async () => {
        token = (await signup({ email: 'loans@example.com' })).data.token;
    });

    it.each(['/loan/eligibility', '/loan/explanation', '/loan/compare'])('%s needs a login', async (path) => {
        const response = await request(app).post(`${api}${path}`).send(application());
        expect(response.status).toBe(401);
        expect(response.body.code).toBe('1025');
    });

    it('reports health', async () => {
        const response = await request(app).get(`${api}/health`);
        expect(response.body).toMatchObject({ success: true, code: '5009' });
    });

    it('returns a decision with a full schedule', async () => {
        const response = await post('/loan/eligibility').send(application());
        expect(response.status).toBe(200);
        expect(response.body.data.decision).toBe('APPROVED');
        expect(response.body.data.offer.schedule).toHaveLength(36);
    });

    it('returns a coded validation error', async () => {
        const response = await post('/loan/eligibility').send(application({ creditScore: 1000 }));
        expect(response.status).toBe(422);
        expect(response.body).toMatchObject({
            code: '1009', field: 'creditScore', message: 'Credit score must be between 300 and 900.'
        });
    });

    it('rejects malformed JSON', async () => {
        const response = await post('/loan/eligibility').set('Content-Type', 'application/json').send('{bad');
        expect(response.status).toBe(400);
        expect(response.body.code).toBe('1019');
    });

    it('explains with the template when no LLM key is set', async () => {
        const response = await post('/loan/explanation').send(application());
        expect(response.body.data.source).toBe('TEMPLATE');
    });

    it('compares two scenarios and names the cheaper one', async () => {
        const response = await post('/loan/compare')
            .send({ first: application({ tenureMonths: 60 }), second: application({ tenureMonths: 24 }) });
        expect(response.body.data.cheaper).toBe('second');
    });

    it('returns 404 for unknown routes', async () => {
        const response = await request(app).get(`${api}/nothing`);
        expect(response.body.code).toBe('1028');
    });
});

describe('accounts and history', () => {
    it('signs up once per email', async () => {
        expect((await signup()).code).toBe('5004');
        expect((await signup({ email: 'ASHA@example.com' })).code).toBe('1023');
    });

    it('logs in with the right password only', async () => {
        const ok = await request(app).post(`${api}/auth/login`).send({ email: account.email, password: account.password });
        const bad = await request(app).post(`${api}/auth/login`).send({ email: account.email, password: 'Wrong1234' });
        expect(ok.body.data.token).toBeDefined();
        expect(ok.body.data.user.passwordHash).toBeUndefined();
        expect(bad.status).toBe(401);
        expect(bad.body.code).toBe('1024');
    });

    it('protects history', async () => {
        expect((await request(app).get(`${api}/loan/history`)).body.code).toBe('1025');
        expect((await request(app).get(`${api}/loan/history`).set('Authorization', 'Bearer junk')).body.code).toBe('1026');
    });

    it('keeps each user history separate', async () => {
        const first = await signup({ email: 'one@example.com' });
        const second = await signup({ email: 'two@example.com' });
        const saved = await request(app).post(`${api}/loan/history`).set('Authorization', `Bearer ${first.data.token}`).send(application());
        expect(saved.status).toBe(201);

        const mine = await request(app).get(`${api}/loan/history`).set('Authorization', `Bearer ${first.data.token}`);
        const theirs = await request(app).get(`${api}/loan/history`).set('Authorization', `Bearer ${second.data.token}`);
        expect(mine.body.data).toHaveLength(1);
        expect(mine.body.data[0]).toMatchObject({ decision: 'APPROVED', annualRate: 10.5 });
        expect(theirs.body.data).toHaveLength(0);
    });

    it('lets only the reviewer see all applications, without emails', async () => {
        const user = await signup({ email: 'three@example.com' });
        const denied = await request(app).get(`${api}/loan/applications`).set('Authorization', `Bearer ${user.data.token}`);
        expect(denied.status).toBe(403);

        const reviewer = await request(app).post(`${api}/auth/login`).send({ email: 'reviewer@example.com', password: 'Reviewer123' });
        const allowed = await request(app).get(`${api}/loan/applications`).set('Authorization', `Bearer ${reviewer.body.data.token}`);
        expect(allowed.body.data[0].applicantName).toBe('Asha Verma');
        expect(JSON.stringify(allowed.body.data)).not.toContain('@example.com');
    });
});
