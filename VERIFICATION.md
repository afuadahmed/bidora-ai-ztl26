# Verification notes (observed)

- `npm run test`: pass — GRANT-002 excess 300,000 minor units ($3,000).
- `npm run build`: pass — Vite production bundle.
- Production HTTP: `/features` and `/audit` return 200 (checked 2026-12-26).
- Browser UI: `/features` renders feature contract table (Cloudflare Pages).
- AI evaluation (observed on production `/audit`): **12/12 pass** (100% on fixture set); mandatory classifier recall 100% on labelled subset.
- Targets (hypotheses): ≥90% mandatory recall on labelled classifier cases; zero approvals with open mandatory blockers — compare evaluation output to targets manually.

## Limitations

- Local NLP only; ambiguous legal wording flagged, not resolved.
- Browser audit log is mutable; no server tenant isolation.
- `duplicate-import` case documents UI warning path; not fully automated in evaluation.