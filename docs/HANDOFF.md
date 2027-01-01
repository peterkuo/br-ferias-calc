# HANDOFF — br-ferias-calc

- **Status**: `PUBLISHED_UPGRADED` (v003 pushed to `origin/main` on published repo `peterkuo/br-ferias-calc`)
- **Updated**: `2027-01-01`
- **Version**: `v003` (`version.js` & `tools/test-profile.json` `confirmed`)
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Statutory Fix (T2-MEDIUM #4)**: Replaced legacy `calc.js:49` (`entitledDays === 20 ? 20 : 30`) coercion with full `5..30` split vacation days (CLT Art. 134 §1º) + cross-field `vacationDaysTaken + abonoDays <= 30` guard (CLT Art. 143), 2026 INSS Portaria Interministerial MPS/MF nº 13/2026 (ceiling R$ 8,475.55 -> max R$ 988.09), and 2026 IRRF Lei nº 15.270/2025 (exempt <= R$ 5,000, linear redutor R$ 5,000.01–7,350.00).
- **Oracles**: 34 independent hand-calculated Oracle cases + 8 R230 probes (`tools/oracles/compact.json` -> `index.json` + `r230-probes.json`).
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs br-ferias-calc` (`0 errors`, `0 warnings`, `overflow: false`).
- **Independent Jury 2.2 Audit**: **PASS — 97/100** (Round 1, `0 P0 / 0 P1 / 1 P2`).
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v003`).
