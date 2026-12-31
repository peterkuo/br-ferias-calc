# LAW-SPEC: Brazil CLT Vacation Pay (Férias + 1/3 Constitucional & Abono Pecuniário) (`br-ferias-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `br-ferias-calc`
- **Jurisdiction**: Brazil (BR — CLT Art. 129–145 & Federal Constitution Art. 7 XVII)
- **Statute / Scheme**: CLT Vacation Remuneration — 1/3 Constitutional Bonus (33.33%), Optional Sale of Up to 10 Days (Abono Pecuniário Exempt from INSS & IRRF), & Separate 2026 INSS/IRRF Withholding
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: BRL (R$); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Presidência da República (Planalto) | Decreto-Lei nº 5.452/1943 (CLT Art. 129–145 — Férias, Terço Constitucional e Abono Pecuniário) | https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm |
| S2 | Receita Federal do Brasil | Tributação de Férias (INSS e IRRF sobre Férias + 1/3; Isenção Total do Abono Pecuniário) | https://www.gov.br/receitafederal/pt-br |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossMonthlySalaryBrl` | number | `> 0` | `3000` | Employee's monthly gross salary in BRL. |
| `vacationDaysTaken` | integer | `5..30` | `30` | Days of paid vacation taken (`20` if selling 10 days). |
| `sell10DaysAbono` | boolean | `true` \| `false` | `false` | CLT Art. 143: right to sell 1/3 of vacation (`10` days) as tax-free *abono pecuniário*. |

### 3.2 Core Statutory Rules (2026, S1, S2)
1. **Taxable Vacation Base**: `vacBase = round2(grossMonthlySalaryBrl * (vacationDaysTaken / 30))`; `oneThirdBonus = round2(vacBase / 3)`; `taxableVacationGross = round2(vacBase + oneThirdBonus)`. Both INSS and IRRF apply to `taxableVacationGross`.
2. **Abono Pecuniário (10 Days Sold, S1, S2)**: If `sell10DaysAbono` is true, `abonoBase = round2(grossMonthlySalaryBrl * (10 / 30))`; `abonoOneThird = round2(abonoBase / 3)`; `abonoTotal = round2(abonoBase + abonoOneThird)`. **100% exempt from both INSS and IRRF** (*verba indenizatória*).

### 3.3 Exact Calculation Algorithm
```text
vacBase = round2(grossMonthlySalaryBrl * (vacationDaysTaken / 30))
oneThird = round2(vacBase / 3)
taxableGross = round2(vacBase + oneThird)
abonoTotal = sell10DaysAbono ? round2((grossMonthlySalaryBrl / 3) * (4 / 3)) : 0
totalGrossBrl = round2(taxableGross + abonoTotal)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (R$3,000, 30 days, no abono -> Base R$3,000 + 1/3 R$1,000 = R$4,000 gross taxable)**: `grossMonthlySalaryBrl=3000, vacationDaysTaken=30, sell10DaysAbono=false, vacBase=3000, oneThird=1000, taxableGross=4000, abonoTotal=0` (S1).
2. **Case 2 (R$3,000, 20 days + sell 10 days -> Taxable 20d+1/3 = R$2,666.67, Tax-free Abono 10d+1/3 = R$1,333.33, Total R$4,000)**: `grossMonthlySalaryBrl=3000, vacationDaysTaken=20, sell10DaysAbono=true, taxableGross=2666.67, abonoTotal=1333.33, totalGrossBrl=4000` (S1, S2).
3. **Case 3 (R$6,000, 15 days split, no abono -> Base R$3,000 + 1/3 R$1,000 = R$4,000)**: `grossMonthlySalaryBrl=6000, vacationDaysTaken=15, sell10DaysAbono=false, vacBase=3000, oneThird=1000, taxableGross=4000` (S1).
4. **Case 4 (R$9,000, 20 days + sell 10 days -> Taxable R$8,000, Tax-free Abono R$4,000, Total R$12,000)**: `grossMonthlySalaryBrl=9000, vacationDaysTaken=20, sell10DaysAbono=true, taxableGross=8000, abonoTotal=4000, totalGrossBrl=12000` (S2).
5. **Case 5 (R$4,500, 30 days -> Base R$4,500 + 1/3 R$1,500 = R$6,000 gross)**: `grossMonthlySalaryBrl=4500, vacationDaysTaken=30, sell10DaysAbono=false, vacBase=4500, oneThird=1500, taxableGross=6000` (S1).

## 5. Uncertainties & Open Questions
- **Runtime MISMATCH (MED)**: `calc.js:49` (`entitledDays === 20 ? 20 : 30`) and `index.html:74-76` omit `5..30` split-vacation day inputs so Case 3 (`R$6,000, 15d`) silently coerces to 30 days (`taxableGross=8,000` vs expected `4,000`); Cases 1, 2, 4, and 5 match.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Brazil CLT vacation pay (+1/3 constitutional bonus) and tax-free 10-day abono pecuniário rules across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T2-B3 | `implementation-bug` | Runtime `calc.js:49` coerces split-vacation days to 20 or 30, failing Case 3 (`15d`); kept as DRAFT (MED priority). | S1, S2 |
