# PalmPay onboarding UX teardown (concept redesign)

Unofficial UX case study prototype exploring recoverable error states during mobile wallet onboarding. Not affiliated with PalmPay.

## Research method

Derived from 5 pilot sessions, think-aloud, severity 1 to 3, mock data. All user records, BVN checks, and camera states in this prototype use mock data.

Three failure modes addressed:
1. BVN already linked to another account without a recovery path (1 gave up, 1 feared rejection).
2. Face verification failures caused by poor lighting and unclear prompts (failed for 3 of 5).
3. Name mismatch errors that did not identify the conflicting middle name field (1 blocked).

## Live demo

`https://dev-igwe.github.io/palmpay-onboarding-ux/`

The GitHub Actions workflow converts `public/og.svg` to `public/og.png` at 1200x630 automatically during deployment. If you host elsewhere, export `public/og.svg` to `public/og.png` at 1200x630 before sharing the live link.

## Run locally

```bash
npm install
npm run dev
