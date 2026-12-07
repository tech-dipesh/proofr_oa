# proofr_oa

A small cold email tool for students who want to work at startups in India. Add your CV, get a ranked list of founders with a reason for each, write a short email, send a test to yourself, and track what happens. No real founder is ever emailed.

## Start

```bash
cd api && pnpm i && cp .env.example .env
pnpm generate && pnpm migrate && pnpm seed
pnpm dev
```

```bash
cd web && pnpm i && cp .env.example .env && pnpm dev
```

Put a free Neon connection string in `api/.env` as `DB_URL`. Test sending is optional: add a Brevo SMTP login, an SMTP key, a sender verified in Brevo and your own address, and test emails go only to that address. Without them the send button says it is not set up.

## Methodology

### Approach
The problem: a student writing to founders either sends generic mail or spends hours researching each person. I built the five screens of the brief: a profile page read from a CV, a ranked people list with a reason each, a person page, a short draft to edit and send as a test, and a tracker. Mapped is paid, so I worked from its public flow and settings page and kept only what the brief asks for, plus two small things from Mapped: people you already wrote to are hidden, and the list shows a batch of five at a time.

### Data sourcing
The pool is 30 YC India companies and 54 founders, from a list of 50 ranked by team size. I kept companies with 38 to 350 people. Founder colleges come from public YC and company pages, with a source link on every row. Nothing is scraped, and LinkedIn is not used. Domains, one-line descriptions and tags were entered by hand and are coarse, so check them. The seed prints every domain with no mail records.

### Email-finding method
1. Use an email I verified by hand. This covers all founders so far.
2. Otherwise guess `first@domain` and check that the domain has mail records with a DNS lookup. The page says plainly that the mailbox is not confirmed, and a button rechecks the domain.

I do not probe mailboxes myself. Many hosts block outbound port 25, and catch-all domains return false positives.

At scale, per 1,000 founders as of December 2026, check prices before relying on them: finding with Hunter costs 1 credit per email found and a miss is free, and its Starter plan is $49 a month for 2,000 credits, so about $25. Verifying with Bouncer costs $8 per 1,000 at the smallest block, falling to $2 at very large volume. Together that is about $33 per 1,000 founders.

### Matching and personalisation
Each founder gets points from independent signals, and every reason shown comes from a field that actually matched: skill fit with the startup's tags 25, same college 25, same past company 15, profile similarity from a small local embedding model 15, startup has a careers page 10, same city 5, technical founder 5. A signal with no data is skipped. The total is divided by at least 50 points, so a founder with almost no data cannot look better than they are. The weights are judgment calls in one object in `api/src/people/rank.ts`.

Drafts are templates filled from matched facts, so nothing is invented. Each hook has several sentence shapes picked per founder, a plain-words check flags phrases that sound written by a tool, and the page lists the facts each email uses.

### Tools and AI used
I used Claude to plan, write and test most of the code, and I reviewed and ran it. There is no language model at runtime. Similarity uses all-MiniLM-L6-v2 through transformers.js, which runs locally with no API key. Test emails go through Brevo SMTP.

### Tech stack and architecture
- React and Vite: the web app, with react-router and Tailwind v4
- Express and TypeScript: the api
- Postgres on Neon, with Prisma
- transformers.js: free local embeddings
- Brevo SMTP through nodemailer: test sends

One language end to end keeps it simple to run. The profile page is the single source of truth for drafts. Visitors get an anonymous cookie session instead of a login, so each person has their own profile.

### Costs
Running it costs nothing: Neon and Brevo free plans, a local embedding model, and no hosting is needed to run it locally. At scale the cost is mostly email data, about $33 per 1,000 founders as above, then paid database and sending plans as volume grows.

### TradeOf:

- The careers page flag is true for every startup, so it never changes the order. It does not mean open roles.
- Every founder is entered as Co-founder with no past companies, so the same-company signal rarely fires.
- 46 of 54 emails are guesses. The CV parser is rule based and works best on plain single column CVs, so the profile stays editable.
- No login: sessions pile up in the database, and send caps are per session plus an in-memory daily cap.
- Statuses in the tracker are set by hand, since nothing real is sent.
- I cut GitHub and portfolio import and mailbox probing to keep the build small.

### Extra I:
- Connect the user's inbox so replies update the tracker on their own.
- Learn each domain's email pattern from verified addresses, and feed bounces back into the guess.
- Schedule batches with warm-up and per-domain caps, so deliverability is protected.
- Replace the careers page flag with real open roles.
- Move similarity to pgvector with a nightly refresh once the pool is large.
- As the owner, I would measure reply rate per draft shape and keep what gets replies. For Proofr, I would pair outreach with the community so founders see short, verified student profiles and cold mail starts to feel warm.

Thanks.
