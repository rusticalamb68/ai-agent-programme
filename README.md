# 6-Month AI Agent Programme

Interactive sales brochure for Rustica's small business offer: one new AI agent built and handed over every month for six months, at $800 + GST a month.

## What's on the page

- The offer and price, with a six-step graphic for months 1–6
- An explorer for the six agents, with a before-and-after for each
- What's included every month
- A time-back calculator that compares the owner's own estimate with the programme cost
- Who it's for, frequently asked questions, about Rustica, and contact details
- A link to the setup questionnaire at `/questionnaire/`

## Files

- `public/index.html`: the brochure (HTML, CSS and JavaScript in one file, no build step).
- `private/questionnaire.html`: the setup questionnaire. Owners answer by typing or speaking and download a Markdown brief for each agent. It is not served directly.
- `api/questionnaire.js`: serves the questionnaire at `/questionnaire/` only after the visitor enters the password (`QUESTIONNAIRE_PASSWORD` in Vercel). Access is remembered for 30 days on that device.

Live at https://agents.rusticalamb.com

## Deploying

Vercel serves `public/` as a static site and `api/` as functions. Every push to `main` deploys automatically.
