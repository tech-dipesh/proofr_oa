# proofr_oa
A small cold email tool for students who want to work at startups in India. Add your CV, get a ranked list of founders with a reason for each, write a short email, send a test to yourself, and track what happens.

Built for the Proofr internship assignment, with Mapped as the reference. No real founder is ever emailed.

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

## How it fits together
- The profile page is the single source of truth. Every draft reads from it.
- Visitors get an anonymous cookie session instead of a login, so each person has their own profile.
- The startup pool is 30 YC India companies with 54 founders, in `api/prisma/startups.json`, each with a source link.

## Ranking
Each founder gets points from independent signals, and every reason shown comes from a field that actually matched.
- Skill fit with the startup's tags: 25
- Same college: 25
- Same past company: 15
- Profile similarity from a small local embedding model: 15
- Startup has a careers page: 10
- Same city: 5
- Technical founder: 5

A signal with no data is skipped. The total is divided by at least 50 points so a founder with almost no data cannot look better than they are. Weights are judgment calls and live in one object in `api/src/people/rank.ts`.

## Founder emails
1. Use the email a founder published, if any. None are in the sample yet.
2. Otherwise guess `first@domain`, and check the domain has mail records with a DNS lookup.
3. Show it honestly: guessed, domain accepts mail, mailbox not confirmed.

At scale I would add a paid finder and a verifier such as Bouncer. Pricing changes, so I would check it before putting numbers in the doc.

## Drafts
Drafts are templates filled from matched facts, so nothing is invented. Each hook has several sentence shapes, picked per founder, to avoid a cloned batch. A short plain-words check flags phrases that sound written by a tool, and the page lists the facts each email uses.

## Stack
- React and Vite: the web app, with react-router and Tailwind v4
- Express and TypeScript: the api
- Postgres on Neon, with Prisma
- transformers.js: free local embeddings, no API keys
- Brevo SMTP through nodemailer: test sends

## Trade-offs
- The careers page flag does not mean open roles. It is true for every startup, so it never changes the order.
- Every founder is entered as Co-founder, and past companies are empty, so the same-company signal rarely fires.
- Every email is guessed. Domains, descriptions and tags were entered by hand and need a spot check. The seed prints domains with no mail records.
- The CV parser is rule based and works best on plain single column CVs. The profile stays editable for that reason.
- No login: sessions pile up in the database, and send caps are per session plus an in-memory daily cap.
- Statuses in the tracker are set by hand, since nothing real is sent.

Thanks
