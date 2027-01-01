/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.brFeriasCalcCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('br-ferias-calc: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "br-ferias-2026",
    region: "BR",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-15",
    authority: "Presidência da República (CLT) · Receita Federal do Brasil · Ministério da Previdência Social",
    officialUrl: "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm",
    currency: "BRL",
    timeZone: "America/Sao_Paulo"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'br-ferias-calc-state-v2',
    mirrorV2: 'br-ferias-calc-mirror-v2',
    optIn: 'br-ferias-calc-optin-v2',
    optInGen: 'br-ferias-calc-optingen-v2',
    lang: 'br-ferias-calc-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "grossMonthlySalaryBrl": "3000.00",
  "vacationDaysTaken": "30",
  "sell10DaysAbono": "false",
  "dependents": "0",
  "advance13thSalary": "false"
});

  const PRESETS = Object.freeze({
  "full30": {
    "grossMonthlySalaryBrl": "3000.00",
    "vacationDaysTaken": "30",
    "sell10DaysAbono": "false",
    "dependents": "0",
    "advance13thSalary": "false"
  },
  "abono20": {
    "grossMonthlySalaryBrl": "3000.00",
    "vacationDaysTaken": "20",
    "sell10DaysAbono": "true",
    "dependents": "0",
    "advance13thSalary": "false"
  },
  "split15": {
    "grossMonthlySalaryBrl": "6000.00",
    "vacationDaysTaken": "15",
    "sell10DaysAbono": "false",
    "dependents": "0",
    "advance13thSalary": "false"
  },
  "high9k": {
    "grossMonthlySalaryBrl": "9000.00",
    "vacationDaysTaken": "20",
    "sell10DaysAbono": "true",
    "dependents": "0",
    "advance13thSalary": "false"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeBrFeriasCalc: evaluate,
    evaluateRuntimeWithDrafts
  });
});
