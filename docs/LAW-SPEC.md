# LAW-SPEC: Brazil CLT Vacation Pay (Férias + 1/3 Constitucional & Abono Pecuniário) (`br-ferias-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `br-ferias-calc`
- **Jurisdiction**: Brazil (BR — CLT Art. 129–145 & Federal Constitution Art. 7 XVII)
- **Statute / Scheme**: CLT Vacation Remuneration — Flexible Split Vacation (5–30 days, CLT Art. 134 §1º), 1/3 Constitutional Bonus (33.33%), Optional Sale of 10 Days (Abono Pecuniário Exempt from INSS & IRRF, CLT Art. 143 & ADI RFB 28/2009), Optional 50% 13th Salary Advance (Lei nº 4.749/1965), & 2026 Progressive INSS (Portaria Interministerial MPS/MF nº 13/2026) + 2026 IRRF with Exemption/Reduction (Lei nº 15.270/2025)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: BRL (R$); exact integer centavos, rounded half-up to 2 decimal places (`HALF_UP`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Presidência da República (Planalto) | Decreto-Lei nº 5.452/1943 (CLT Art. 129–145 — Férias, Fracionamento Art. 134 §1º, Terço Constitucional e Abono Pecuniário Art. 143) | https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm |
| S2 | Receita Federal do Brasil | Tributação de Férias (INSS e IRRF sobre Férias + 1/3; Isenção Total do Abono Pecuniário — ADI RFB nº 28/2009; Tabela IRRF 2026 & Lei nº 15.270/2025) | https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas |
| S3 | Ministério da Previdência Social / Ministério da Fazenda | Portaria Interministerial MPS/MF nº 13/2026 (Tabela Progressiva INSS 2026 — Salário Mínimo R$ 1.621,00, Teto R$ 8.475,55) | https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal |
| S4 | Presidência da República (Planalto) | Lei nº 15.270/2025 (Isenção de IRRF até R$ 5.000,00 e Redução Linear até R$ 7.350,00 a partir de 01/01/2026) | https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15270.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossMonthlySalaryBrl` | money (BRL centavos) | `0.01..1000000.00` (`> 0`) | `3000.00` | Employee's monthly gross salary in BRL (ungrouped, <= 2 decimal places). |
| `vacationDaysTaken` | integer | `5..30` | `30` | Days of paid vacation taken (CLT Art. 134 §1º allows split periods >= 5 days, up to 30 days). |
| `sell10DaysAbono` | enum | `"false"` \| `"true"` | `"false"` | CLT Art. 143: right to sell 1/3 of 30-day vacation (`10` days) as tax-free *abono pecuniário*. Cross-field guard: `vacationDaysTaken + (sell10DaysAbono ? 10 : 0) <= 30` (so max `20` days taken when selling 10 days). |
| `dependents` | integer | `0..15` | `0` | Number of legal IRRF dependents (`R$ 189,59` deduction per dependent). |
| `advance13thSalary` | enum | `"false"` \| `"true"` | `"false"` | Lei nº 4.749/1965: optional advance of 1st installment (`50%`) of 13th salary with vacation (no INSS/IRRF withheld on 1st installment). |

### 3.2 Core Statutory Rules (2026, S1, S2, S3, S4)
1. **Taxable Vacation Base (S1, STF Tema 985)**:
   - `vacBase = roundHalfUp(grossMonthlySalaryBrl * vacationDaysTaken / 30)`
   - `oneThirdBonus = roundHalfUp(vacBase / 3)`
   - `taxableVacationGross = vacBase + oneThirdBonus`
   - Both INSS and IRRF apply separately to `taxableVacationGross` (*tributação exclusiva/separada do recibo de férias*).
2. **Abono Pecuniário (10 Days Sold, S1, S2)**:
   - If `sell10DaysAbono == "true"` (requires `vacationDaysTaken <= 20`):
     - `abonoBase = roundHalfUp(grossMonthlySalaryBrl * 10 / 30)`
     - `abonoOneThird = roundHalfUp(abonoBase / 3)`
     - `abonoTotal = abonoBase + abonoOneThird`
   - **100% exempt from both INSS and IRRF** (*verba indenizatória*, CLT Art. 144 & ADI RFB nº 28/2009).
3. **13th Salary Advance (Lei nº 4.749/1965)**:
   - If `advance13thSalary == "true"`: `advance13Brl = roundHalfUp(grossMonthlySalaryBrl / 2)`; else `0`. Exempt from INSS/IRRF at advance time.
4. **2026 INSS Progressive Table (Portaria Interministerial MPS/MF nº 13/2026, S3)**:
   - Applied to `min(taxableVacationGross, R$ 8.475,55)` with progressive slices rounded half-up at total:
     - Up to `R$ 1.621,00`: `7.5%`
     - `R$ 1.621,01` to `R$ 2.902,84`: `9.0%`
     - `R$ 2.902,85` to `R$ 4.354,27`: `12.0%`
     - `R$ 4.354,28` to `R$ 8.475,55`: `14.0%`
   - Maximum 2026 INSS contribution at ceiling: `R$ 988,09`.
5. **2026 IRRF Progressive Table + Lei nº 15.270/2025 Exemption/Reduction (S2, S4)**:
   - Compare legal deduction (`inssBrl + dependents * R$ 189,59`) vs simplified monthly discount (`R$ 607,20`); apply `max(legalDeduction, 607.20)`.
   - `irrfBase = max(0, taxableVacationGross - deductionApplied)`.
   - Base table (`parcela a deduzir`):
     - Up to `R$ 2.428,80`: `0%`, deduct `R$ 0,00`
     - `R$ 2.428,81` to `R$ 2.826,65`: `7.5%`, deduct `R$ 182,16`
     - `R$ 2.826,66` to `R$ 3.751,05`: `15.0%`, deduct `R$ 394,16`
     - `R$ 3.751,06` to `R$ 4.664,68`: `22.5%`, deduct `R$ 675,49`
     - Above `R$ 4.664,68`: `27.5%`, deduct `R$ 908,73`
   - **2026 Redutor (Lei nº 15.270/2025)**:
     - If `taxableVacationGross <= R$ 5.000,00`: `redutor = min(rawIrrf, R$ 312,89)` (full IRRF exemption).
     - If `R$ 5.000,00 < taxableVacationGross <= R$ 7.350,00`: `redutor = min(rawIrrf, max(0, R$ 978,62 - roundHalfUp(0.133145 * taxableVacationGross)))`.
     - If `taxableVacationGross > R$ 7.350,00`: `redutor = 0`.
   - `irrfBrl = max(0, rawIrrf - redutor)`.
6. **Totals**:
   - `totalGrossBrl = taxableVacationGross + abonoTotal + advance13Brl`
   - `totalDeductionsBrl = inssBrl + irrfBrl`
   - `netPayoutBrl = totalGrossBrl - totalDeductionsBrl`

### 3.3 Exact Calculation Algorithm (Integer Centavos)
```text
totalDays = vacationDaysTaken + (sell10DaysAbono ? 10 : 0)   // guard: <= 30
vacBase = roundHalfUp(grossMonthlySalaryBrl * vacationDaysTaken / 30)
oneThird = roundHalfUp(vacBase / 3)
taxableGross = vacBase + oneThird
abonoBase = sell10DaysAbono ? roundHalfUp(grossMonthlySalaryBrl * 10 / 30) : 0
abonoOneThird = sell10DaysAbono ? roundHalfUp(abonoBase / 3) : 0
abonoTotal = abonoBase + abonoOneThird
advance13Brl = advance13thSalary ? roundHalfUp(grossMonthlySalaryBrl / 2) : 0
inssBrl = progressiveInss2026(min(taxableGross, 847555))
irrfDeduction = max(inssBrl + dependents * 18959, 60720)
irrfBase = max(0, taxableGross - irrfDeduction)
rawIrrf = max(0, irrfTable(irrfBase))
irrfRedutor = taxableGross <= 500000 ? min(rawIrrf, 31289)
            : taxableGross <= 735000 ? min(rawIrrf, max(0, 97862 - roundHalfUp(taxableGross * 133145 / 1000000)))
            : 0
irrfBrl = max(0, rawIrrf - irrfRedutor)
totalGrossBrl = taxableGross + abonoTotal + advance13Brl
totalDeductionsBrl = inssBrl + irrfBrl
netPayoutBrl = totalGrossBrl - totalDeductionsBrl
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (R$3,000, 30 days, no abono -> Base R$3,000 + 1/3 R$1,000 = R$4,000 gross taxable; INSS R$368.60; IRRF R$0.00 via 2026 Lei 15.270 exemption; Net R$3,631.40)**: `grossMonthlySalaryBrl=3000.00, vacationDaysTaken=30, sell10DaysAbono=false, vacBase=3000.00, oneThird=1000.00, taxableGross=4000.00, abonoTotal=0.00, inssBrl=368.60, irrfBrl=0.00, netPayoutBrl=3631.40` (S1, S3, S4).
2. **Case 2 (R$3,000, 20 days + sell 10 days -> Taxable 20d+1/3 = R$2,666.67, Tax-free Abono 10d+1/3 = R$1,333.33, Total Gross R$4,000.00; INSS R$215.69; IRRF R$0.00; Net R$3,784.31)**: `grossMonthlySalaryBrl=3000.00, vacationDaysTaken=20, sell10DaysAbono=true, vacBase=2000.00, oneThird=666.67, taxableGross=2666.67, abonoTotal=1333.33, totalGrossBrl=4000.00, inssBrl=215.69, irrfBrl=0.00, netPayoutBrl=3784.31` (S1, S2, S3).
3. **Case 3 (R$6,000, 15 days split, no abono -> Base R$3,000 + 1/3 R$1,000 = R$4,000; INSS R$368.60; IRRF R$0.00; Net R$3,631.40)**: `grossMonthlySalaryBrl=6000.00, vacationDaysTaken=15, sell10DaysAbono=false, vacBase=3000.00, oneThird=1000.00, taxableGross=4000.00, abonoTotal=0.00, inssBrl=368.60, irrfBrl=0.00, netPayoutBrl=3631.40` (S1, S3, S4).
4. **Case 4 (R$9,000, 20 days + sell 10 days -> Taxable R$8,000, Tax-free Abono R$4,000, Total Gross R$12,000; INSS R$921.51; IRRF R$1,037.85; Net R$10,040.64)**: `grossMonthlySalaryBrl=9000.00, vacationDaysTaken=20, sell10DaysAbono=true, taxableGross=8000.00, abonoTotal=4000.00, totalGrossBrl=12000.00, inssBrl=921.51, irrfBrl=1037.85, netPayoutBrl=10040.64` (S1, S2, S3, S4).
5. **Case 5 (R$4,500, 30 days -> Base R$4,500 + 1/3 R$1,500 = R$6,000 gross; INSS R$641.51; IRRF R$385.10 after R$179.75 2026 linear redutor; Net R$4,973.39)**: `grossMonthlySalaryBrl=4500.00, vacationDaysTaken=30, sell10DaysAbono=false, vacBase=4500.00, oneThird=1500.00, taxableGross=6000.00, inssBrl=641.51, irrfRedutorBrl=179.75, irrfBrl=385.10, netPayoutBrl=4973.39` (S1, S3, S4).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Brazil CLT vacation pay (+1/3 constitutional bonus) and tax-free 10-day abono pecuniário rules across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T2-B3 | `implementation-bug` | Runtime `calc.js:49` coerces split-vacation days to 20 or 30, failing Case 3 (`15d`); kept as DRAFT (MED priority). | S1, S2 |
| 2027-01-01 | v1.2 Upgrade & Verification | `verified-enacted-in-force` | Rebuilt on calculator-kit v1.2 single-source descriptor: supports full `5..30` split vacation days with `vacationDaysTaken + abonoDays <= 30` cross-field guard, 2026 INSS Portaria 13/2026, and 2026 IRRF Lei nº 15.270/2025; all 5 LAW-SPEC cases and 34 independent Oracles pass. | S1, S2, S3, S4 |
