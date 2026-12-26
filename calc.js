'use strict';

// Brazilian CLT Férias & Abono Pecuniário calculation engine (2026 & 2025 tables).
// All monetary values are in BRL (R$) rounded to 2 decimal places (centavos).
const TAX_YEARS = ['2026', '2025'];
const ENTITLED_OPTIONS = [30, 20];

const INSS_TABLES = {
  '2026': {
    // Portaria Interministerial MPS/MF nº 13/2026 (salário mínimo R$ 1.621,00, teto R$ 8.475,55)
    ceiling: 8475.55,
    brackets: [
      { upTo: 1621.00, rate: 0.075 },
      { upTo: 2902.84, rate: 0.09 },
      { upTo: 4354.27, rate: 0.12 },
      { upTo: 8475.55, rate: 0.14 }
    ]
  },
  '2025': {
    // Portaria Interministerial MPS/MF nº 6/2025 (salário mínimo R$ 1.518,00, teto R$ 8.157,41)
    ceiling: 8157.41,
    brackets: [
      { upTo: 1518.00, rate: 0.075 },
      { upTo: 2793.88, rate: 0.09 },
      { upTo: 4190.83, rate: 0.12 },
      { upTo: 8157.41, rate: 0.14 }
    ]
  }
};

const IRRF_BRACKETS = [
  { upTo: 2428.80, rate: 0, deduct: 0 },
  { upTo: 2826.65, rate: 0.075, deduct: 182.16 },
  { upTo: 3751.05, rate: 0.15, deduct: 394.16 },
  { upTo: 4664.68, rate: 0.225, deduct: 675.49 },
  { upTo: Infinity, rate: 0.275, deduct: 908.73 }
];

const IRRF_DEPENDENT_DEDUCTION = 189.59;
const IRRF_SIMPLIFIED_DISCOUNT = 607.20;

function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const salary = round2(clampNumber(input.salary, 500, 100000, 4500));
  const entitledDays = Number(input.entitledDays) === 20 ? 20 : 30;
  const sellOneThird = input.sellOneThird === undefined ? true : Boolean(input.sellOneThird);
  const dependents = Math.round(clampNumber(input.dependents, 0, 15, 0));
  const advance13 = Boolean(input.advance13);
  const taxYear = input.taxYear === '2025' ? '2025' : '2026';
  return { salary, entitledDays, sellOneThird, dependents, advance13, taxYear };
}

function computeInss(baseGross, taxYear = '2026') {
  const base = Math.max(0, Number(baseGross) || 0);
  if (base <= 0) return 0;
  const table = INSS_TABLES[taxYear] || INSS_TABLES['2026'];
  const capped = Math.min(base, table.ceiling);
  let prev = 0;
  let total = 0;
  for (const b of table.brackets) {
    if (capped <= prev) break;
    const slice = Math.min(capped, b.upTo) - prev;
    if (slice > 0) total += slice * b.rate;
    prev = b.upTo;
  }
  return round2(total);
}

function computeIrrf(taxableGross, inss, dependents = 0, taxYear = '2026') {
  const gross = Math.max(0, Number(taxableGross) || 0);
  if (gross <= 0) {
    return { irrf: 0, base: 0, usedSimplified: false, redutorApplied: 0 };
  }
  const legalDeduction = Math.max(0, Number(inss) || 0) + Math.max(0, dependents) * IRRF_DEPENDENT_DEDUCTION;
  const usedSimplified = IRRF_SIMPLIFIED_DISCOUNT > legalDeduction;
  const deduction = usedSimplified ? IRRF_SIMPLIFIED_DISCOUNT : legalDeduction;
  const base = Math.max(0, round2(gross - deduction));

  let rawIrrf = 0;
  for (const b of IRRF_BRACKETS) {
    if (base <= b.upTo) {
      rawIrrf = Math.max(0, round2(base * b.rate - b.deduct));
      break;
    }
  }

  // Lei nº 15.270/2025 (valid from Jan 2026): full IRRF exemption up to R$ 5,000 and linear transition up to R$ 7,350.
  let redutor = 0;
  if (taxYear === '2026' && rawIrrf > 0) {
    if (gross <= 5000.00) {
      redutor = Math.min(rawIrrf, 312.89);
    } else if (gross <= 7350.00) {
      redutor = Math.max(0, Math.min(rawIrrf, round2(978.62 - 0.133145 * gross)));
    }
  }

  const irrf = Math.max(0, round2(rawIrrf - redutor));
  return { irrf, base, usedSimplified, redutorApplied: round2(redutor) };
}

function evaluateFerias(input = {}) {
  const cfg = normalizeConfig(input);
  const soldDays = cfg.sellOneThird ? Math.floor(cfg.entitledDays / 3) : 0;
  const restDays = cfg.entitledDays - soldDays;
  const daySalary = cfg.salary / 30;

  const feriasBase = round2(daySalary * restDays);
  const tercoBase = round2(feriasBase / 3);
  const taxableGross = round2(feriasBase + tercoBase);

  // Abono Pecuniário (Art. 143/144 CLT + ADI RFB 28/2009): 1/3 sold days + constitutional 1/3 on abono, tax-exempt.
  const abonoBase = round2(daySalary * soldDays);
  const abonoTerco = round2(abonoBase / 3);
  const abonoTotal = round2(abonoBase + abonoTerco);

  const inss = computeInss(taxableGross, cfg.taxYear);
  const irrfInfo = computeIrrf(taxableGross, inss, cfg.dependents, cfg.taxYear);
  const advance13Amount = cfg.advance13 ? round2(cfg.salary * 0.5) : 0;

  const totalGross = round2(taxableGross + abonoTotal + advance13Amount);
  const totalDeductions = round2(inss + irrfInfo.irrf);
  const netPayout = round2(totalGross - totalDeductions);
  const workedDaysSalary = round2(daySalary * soldDays);

  return {
    config: cfg,
    entitledDays: cfg.entitledDays,
    restDays,
    soldDays,
    feriasBase,
    tercoBase,
    taxableGross,
    abonoBase,
    abonoTerco,
    abonoTotal,
    advance13Amount,
    inss,
    irrf: irrfInfo.irrf,
    irrfBase: irrfInfo.base,
    usedSimplified: irrfInfo.usedSimplified,
    redutorApplied: irrfInfo.redutorApplied,
    totalGross,
    totalDeductions,
    netPayout,
    workedDaysSalary
  };
}

function compareFeriasOptions(input = {}) {
  const cfg = normalizeConfig(input);
  const current = evaluateFerias(cfg);
  const noSell = evaluateFerias({ ...cfg, sellOneThird: false });
  const withSell = evaluateFerias({ ...cfg, sellOneThird: true });
  const taxSaved = round2(noSell.totalDeductions - withSell.totalDeductions);
  const receiptGain = round2(withSell.netPayout - noSell.netPayout);
  return {
    config: cfg,
    current,
    noSell,
    withSell,
    taxSaved,
    receiptGain
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    TAX_YEARS,
    ENTITLED_OPTIONS,
    INSS_TABLES,
    IRRF_BRACKETS,
    IRRF_DEPENDENT_DEDUCTION,
    IRRF_SIMPLIFIED_DISCOUNT,
    round2,
    normalizeConfig,
    computeInss,
    computeIrrf,
    evaluateFerias,
    compareFeriasOptions
  };
}
