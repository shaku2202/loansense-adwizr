# LoanSense by Adwizr

A loan planning app: enter a financial profile and a loan request, get a decision from a backend rule engine, and read a plain-English explanation with quantified tips.

## Features

- Eligibility decision with reason, EMI, total interest and repayment schedule
- AI explanation (Google Gemini) with a template fallback when the model is unavailable
- Maximum eligible amount and up to three quantified improvement tips
- What-if slider for the credit score, side-by-side comparison, principal vs interest chart
- Login required for every page and loan API, with saved history and a read-only reviewer dashboard
- Two or three tips whenever an application is not fully approved
- Personal home screen with a time-of-day greeting
- Responsive layout for phones, tablets and desktops, with light and dark mode

## Setup

Requires Node.js 20 or newer (developed on Node 24).

```bash
# Terminal 1: API on http://localhost:4000 (docs at /api-docs)
cd backend
npm install
cp .env.example .env    # add GEMINI_API_KEY
npm run dev

# Terminal 2: web app on http://localhost:3000
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

No database setup is needed locally: the API uses a SQLite file when `DATABASE_URL` is empty.
Without `GEMINI_API_KEY` the app still works and shows the template explanation.
To enable the reviewer dashboard, set `REVIEWER_EMAIL` and `REVIEWER_PASSWORD` in `backend/.env`.

## Using the app and the API

Create an account on the login screen, then check a loan. The loan APIs need the token from signup or login:
open `/api-docs`, call `/auth/signup`, and paste the token into **Authorize**.

## Lending rules

| Credit score | Decision | Rate (p.a.) |
|---|---|---|
| 750 and above | Approved | 10.5% |
| 700 to 749 | Conditionally approved | 12% |
| 650 to 699 | Under review | 14% |
| Below 650 | Declined | no offer |

- **FOIR** (existing EMIs + new EMI, divided by monthly income) must be 50% or less, otherwise the loan is declined. The new EMI is taken to the paisa, as it would be paid; exactly 50% passes.
- **EMI** = `P x r x (1+r)^n / ((1+r)^n - 1)`, where `r` is the monthly rate.
- Schedule rows are rounded to paise; the last instalment absorbs the difference.

### Assumptions beyond the assignment

- Loan amount ₹50,000 to ₹50 lakh, tenure 6 to 84 months.
- Employment type does not change the decision; it changes the documents to keep ready and an advisory note.
- A FOIR breach keeps the decision as Declined and suggests the amount that would pass.

All of these live in `backend/src/constants/lendingPolicy.js`.

## Architecture

```
Swagger -> Route -> Controller -> Business -> Services
                                      |
                                      +-> Engine (pure underwriting functions)
```

| Folder (`backend/src`) | Responsibility |
|---|---|
| `routes` | URLs and middleware |
| `controllers` | Request and response handling, calls the validator |
| `validators` | All Joi schemas |
| `business` | Application flow and the AI prompt |
| `services` | Database and LLM calls |
| `engine` | EMI, FOIR, decision, schedule and tips, with no I/O |
| `constants` | Lending policy and the error and success message catalogues |

### How the AI is kept accurate

1. The engine calculates every number, including the tips.
2. The model receives those figures pre-formatted and is told only to rephrase them.
3. A reply is rejected if it has the wrong shape or contains a number that was not provided.
4. On rejection or failure, a template built from the same figures is shown.

No name or email is sent to the model.

## Tests

```bash
cd backend && npm run test:coverage    # unit and API tests
cd frontend && npm test                # component and utility tests
cd frontend && npx playwright install chromium && npm run test:e2e
```

End-to-end tests run at iPhone, Android, iPad and desktop sizes on Chromium. Set `E2E_WEBKIT=1` to also use the Safari engine.

## Deployment

1. **Database:** create a Neon project and copy its connection string.
2. **API (Render web service, root `backend`):** build `npm install`, start `npm start`. Set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`, `CORS_ORIGINS` (the frontend URL) and the reviewer variables.
3. **Web (Vercel, root `frontend`):** set `NEXT_PUBLIC_API_URL` to `https://<api-host>/api/v1`.

This is a demo. Use sample data only.

## AI coding tool

Built with **Claude Code**.
