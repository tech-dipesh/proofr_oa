# proofr_oa

A small cold email tool for students who want to work at startups in India. Add your CV, get a ranked list of founders with a reason for each, write a short email, send a test to yourself, and track what happens. No real founder is ever emailed.

## Urls:
- Frontend: `https://proofr-oa.netlify.app`: [Frontend Live](https://proofr-oa.netlify.app)
- Backend: `https://proofr-api.onrender.com/health`: [Backend Live](https://proofr-api.onrender.com/health)
- Metholodgy: `https://docs.google.com/document/d/1GlOYQ5WP72NL_gvsNKlMsamdyfPTkv4nuh2tA0kQ514/edit?usp=sharing`: [Metholodgy](https://docs.google.com/document/d/1GlOYQ5WP72NL_gvsNKlMsamdyfPTkv4nuh2tA0kQ514/edit?usp=sharing)

## Setup
```bash
cd backend && npm i && cp .env.example .env  # Add the Postgres db url with also a brevo smtp keys. (Brevo keys are optional only for sending a email) 
npm run generate && npm run migrate && npm run seed
npm run dev
```

```bash
cd frontend && npm i && cp .env.example .env  # Don't Need Any Setup
npm run dev 
```
Frontend Will run on the: `localhost:5173`

## Methodology
### Approach
The problem: a student writing to founders either sends generic mail or spends hours researching each person. I built the five screens of the brief: a profile page read from a CV, a ranked people list with a reason each, a person page, a short draft to edit and send as a test, and a tracker.

### Data sourcing
The pool is 30 YC India companies and 54 founders, from a list of 50 ranked by team size. I kept companies with 38 to 350 people. Founder colleges come from public YC and company pages, with a source link on every row. 

### Email-finding method
1. Used a `contactout` which i think there is no other tool better than this for finding it.
2. Otherwise guess `first@domain` and check that the domain has mail records with a DNS lookup. The page says plainly that the mailbox is not confirmed, and a button rechecks the domain.
Which for the Finding the Api based We can use the: `FullEnrich` Api which have the cost per usage. if we find the work email which cost the `$0.055 per email` which if we calculate a it'll cost a: `$55` for that when we use the personal email address it can exceed to the: `$166` but also on here if we use the company based which can reduce the cost to the: `$25` on the api based.
Which is the cheapest way to find approach.

### Matching and personalisation
Each founder gets points from independent signals, and every reason shown comes from a field that actually matched: skill fit with the startup's tags 25, same college 25, same past company 15, profile similarity from a small local embedding model 15, startup has a careers page 10, same city 5, technical founder 5. A signal with no data is skipped. The total is divided by at least 50 points, so a founder with almost no data cannot look better than they are. The weights are judgment calls in one object in `api/src/people/rank.ts`.

Drafts are templates filled from matched facts, so nothing is invented. Each hook has several sentence shapes picked per founder, a plain-words check flags phrases that sound written by a tool, and the page lists the facts each email uses.

### Tools and AI used
I've used Claude Code for proposal planning and also for writing code, but it doesn't have complete control. Before writing anything, it enforces every defined rul —such as how to decide the tech stack and how to write code in a highly enforced way, databaes schema routing way stylying rules. which can be a useful for the  scaffolding code and for key things like validating emails and SMTP with a profile extractor, which I enforce through highly structured rules.

### Tech stack and architecture
- React and Vite: the web app, with react-router and Tailwind v4
- Express and TypeScript: the api
- Postgres on Neon, with Prisma
- transformers.js: free local embeddings
- Brevo SMTP through nodemailer: test sends

### Costs
Running it costs nothing: Neon and Brevo free plans, a local embedding model, and no hosting is needed to run it locally. It can cost when we plan to go for the 1000 founders.

### TradeOf:
- The careers page flag is true for every startup, so it never changes the order. It does not mean open roles.
- The Cost are little bit high when we go on the programmatic way but on the UI way it'll cost a pretty cheap.
- No login: sessions pile up in the database, and send caps are per session plus an in-memory daily cap.
- I cut GitHub and portfolio import and mailbox probing to keep the build small.

### Extra I Build:
- Connect the user's inbox so replies update the tracker on their own.
- Learn each domain's email pattern from verified addresses, and feed bounces back into the guess.
- Schedule batches with warm-up and per-domain caps, so deliverability is protected.
- Replace the careers page flag with real open roles.
- Move similarity to pgvector with a nightly refresh once the pool is large.
- As the owner, I would measure reply rate per draft shape and keep what gets replies. For Proofr, I would pair outreach with the community so founders see short, verified student profiles and cold mail starts to feel warm.

Thanks.
