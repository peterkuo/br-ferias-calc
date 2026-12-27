'use strict';

const el = id => document.getElementById(id);
const storageKey = 'br-ferias-calc.language';
const stateKey = 'br-ferias-calc.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  salary: 4500,
  entitledDays: 30,
  sellOneThird: true,
  dependents: 0,
  advance13: false,
  taxYear: '2026'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatBrl(amount) {
  const n = Number(amount) || 0;
  return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatBrlShort(amount) {
  const n = Math.round(Number(amount) || 0);
  if (n >= 1000) {
    return 'R$ ' + (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1).replace('.', ',') + 'k';
  }
  return 'R$ ' + n;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'br-ferias-calc', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const code = currentLang();
    const t = messages[code];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(cmp) {
  const svg = el('compareSvg');
  if (!svg) return;
  const t = messages[currentLang()];
  const W = 640;
  const H = 164;
  const padL = 132;
  const padR = 96;
  const plotW = W - padL - padR;

  const { noSell, withSell } = cmp;
  const maxVal = Math.max(noSell.totalGross, withSell.totalGross, 100);
  const wOf = val => Math.max(0, (val / maxVal) * plotW);

  const sold = withSell.soldDays;
  const rows = [
    {
      label: t.chartNoSell.replaceAll('{days}', String(noSell.entitledDays)),
      netTaxable: round2(noSell.netPayout),
      abono: 0,
      tax: noSell.totalDeductions,
      totalNet: noSell.netPayout,
      active: !cmp.config.sellOneThird,
      y: 26
    },
    {
      label: t.chartSell.replaceAll('{rest}', String(withSell.restDays)).replaceAll('{sold}', String(sold)),
      netTaxable: round2(withSell.netPayout - withSell.abonoTotal),
      abono: withSell.abonoTotal,
      tax: withSell.totalDeductions,
      totalNet: withSell.netPayout,
      active: cmp.config.sellOneThird,
      y: 92
    }
  ];

  const nodes = [];

  // Subtle vertical gridlines
  for (const frac of [0.25, 0.5, 0.75, 1]) {
    const gx = padL + plotW * frac;
    nodes.push(svgEl('line', {
      x1: gx, y1: 14, x2: gx, y2: H - 24,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: gx, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10.5
    }, formatBrlShort(maxVal * frac)));
  }

  for (const row of rows) {
    const barH = 34;
    const xNet = padL;
    const wNet = wOf(row.netTaxable);
    const wAbono = wOf(row.abono);
    const wTax = wOf(row.tax);

    if (row.active) {
      nodes.push(svgEl('rect', {
        x: 8, y: row.y - 8, width: W - 16, height: barH + 16, rx: 10,
        fill: '#e4efe9', 'fill-opacity': 0.45
      }));
    }

    nodes.push(svgEl('text', {
      x: 16, y: row.y + barH / 2 + 4,
      fill: row.active ? '#20583c' : '#5b665e',
      'font-size': 12,
      'font-weight': row.active ? 700 : 600
    }, row.label));

    if (wNet > 0.5) {
      nodes.push(svgEl('rect', {
        x: xNet, y: row.y, width: wNet, height: barH, rx: 4,
        fill: '#20583c'
      }));
    }
    if (wAbono > 0.5) {
      nodes.push(svgEl('rect', {
        x: xNet + wNet, y: row.y, width: wAbono, height: barH, rx: 4,
        fill: '#c48a1d'
      }));
    }
    if (wTax > 0.5) {
      nodes.push(svgEl('rect', {
        x: xNet + wNet + wAbono, y: row.y, width: wTax, height: barH, rx: 4,
        fill: '#a63429', 'fill-opacity': 0.78
      }));
    }

    nodes.push(svgEl('text', {
      x: padL + plotW + 8, y: row.y + barH / 2 + 4,
      fill: row.active ? '#20583c' : '#252f28',
      'font-size': 12,
      'font-weight': 700
    }, formatBrl(row.totalNet)));
  }

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const cmp = compareFeriasOptions(state);
  const cur = cmp.current;
  state = cmp.config;

  const soldCap = Math.floor(state.entitledDays / 3);
  const restIfSell = state.entitledDays - soldCap;

  // Hero card
  const pill = el('statusPill');
  pill.dataset.mode = state.sellOneThird ? 'sell' : 'rest';
  pill.textContent = state.sellOneThird
    ? t.pillAbono.replaceAll('{sold}', String(cur.soldDays))
    : t.pillRest.replaceAll('{rest}', String(cur.restDays));

  el('netPayoutValue').textContent = formatBrl(cur.netPayout);
  el('abonoBadge').textContent = state.sellOneThird
    ? t.abonoBadgeActive.replaceAll('{amount}', formatBrl(cur.abonoTotal))
    : t.abonoBadgeOff.replaceAll('{sold}', String(soldCap)).replaceAll('{saved}', formatBrl(cmp.taxSaved));

  if (state.sellOneThird) {
    el('heroCompareLabel').textContent = t.heroCompareLabelSell.replaceAll('{sold}', String(cur.soldDays));
    el('heroCompareValue').textContent = formatBrl(cur.netPayout + cur.workedDaysSalary);
  } else {
    el('heroCompareLabel').textContent = t.heroCompareLabelRest.replaceAll('{sold}', String(soldCap));
    el('heroCompareValue').textContent = '+' + formatBrl(cmp.receiptGain);
  }

  // Comparison strip
  el('cmpNoSellLabel').textContent = t.cmpNoSellTitle.replaceAll('{days}', String(state.entitledDays));
  el('cmpNoSellNet').textContent = formatBrl(cmp.noSell.netPayout);
  el('cmpSellLabel').textContent = t.cmpSellTitle.replaceAll('{rest}', String(restIfSell)).replaceAll('{sold}', String(soldCap));
  el('cmpSellNet').textContent = formatBrl(cmp.withSell.netPayout);
  el('cmpTaxSaved').textContent = (cmp.taxSaved >= 0 ? '+' : '') + formatBrl(cmp.taxSaved);

  // Mode buttons & labels
  el('sellOffBtn').textContent = t.sellOffText.replaceAll('{days}', String(state.entitledDays));
  el('sellOnBtn').textContent = t.sellOnText.replaceAll('{sold}', String(soldCap)).replaceAll('{rest}', String(restIfSell));

  for (const btn of document.querySelectorAll('[data-days]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.days) === state.entitledDays));
  }
  for (const btn of document.querySelectorAll('[data-sell]')) {
    const active = (btn.dataset.sell === '1') === state.sellOneThird;
    btn.setAttribute('aria-pressed', String(active));
  }
  for (const btn of document.querySelectorAll('[data-tax-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.taxYear === state.taxYear));
  }
  el('advance13Btn').setAttribute('aria-pressed', String(state.advance13));

  // Inputs sync
  const salInput = el('salary');
  if (document.activeElement !== salInput) salInput.value = String(state.salary);
  el('salaryRange').value = String(Math.min(20000, Math.max(1500, state.salary)));

  const depInput = el('dependents');
  if (document.activeElement !== depInput) depInput.value = String(state.dependents);

  // Breakdown cells
  el('bdRestLabel').textContent = t.bdRestLabel.replaceAll('{rest}', String(cur.restDays));
  el('bdTaxableGross').textContent = formatBrl(cur.taxableGross);
  el('bdAbonoLabel').textContent = t.bdAbonoLabel.replaceAll('{sold}', String(cur.soldDays));
  el('bdAbonoTotal').textContent = formatBrl(cur.abonoTotal);
  el('bdDeductions').textContent = '−' + formatBrl(cur.totalDeductions);
  el('bdTaxSplit').textContent = t.bdTaxSplit
    .replaceAll('{inss}', formatBrl(cur.inss))
    .replaceAll('{irrf}', formatBrl(cur.irrf));
  el('bdWorkedPay').textContent = formatBrl(cur.workedDaysSalary);
  el('bdMonthNote').textContent = cur.soldDays > 0
    ? t.bdMonthNoteOn.replaceAll('{sold}', String(cur.soldDays))
    : t.bdMonthNoteOff;

  renderChart(cmp);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-days]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, entitledDays: Number(btn.dataset.days) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-sell]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, sellOneThird: btn.dataset.sell === '1' });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-tax-year]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, taxYear: btn.dataset.taxYear });
    saveState();
    render();
  };
}

el('advance13Btn').onclick = () => {
  state = normalizeConfig({ ...state, advance13: !state.advance13 });
  saveState();
  render();
};

function updateSalary(next) {
  state = normalizeConfig({ ...state, salary: next });
  saveState();
  render();
}

el('salaryDown').onclick = () => updateSalary(state.salary - 250);
el('salaryUp').onclick = () => updateSalary(state.salary + 250);
el('salary').oninput = () => {
  const v = Number(el('salary').value);
  if (Number.isFinite(v) && v >= 500) updateSalary(v);
};
el('salary').onblur = () => { el('salary').value = String(state.salary); };
el('salaryRange').oninput = () => updateSalary(Number(el('salaryRange').value));

function updateDependents(next) {
  state = normalizeConfig({ ...state, dependents: next });
  saveState();
  render();
}

el('depDown').onclick = () => updateDependents(state.dependents - 1);
el('depUp').onclick = () => updateDependents(state.dependents + 1);
el('dependents').oninput = () => {
  const v = Number(el('dependents').value);
  if (Number.isFinite(v) && v >= 0) updateDependents(v);
};
el('dependents').onblur = () => { el('dependents').value = String(state.dependents); };

el('copySummary').onclick = async () => {
  const code = currentLang();
  const t = messages[code];
  const cur = evaluateFerias(state);
  const cmp = compareFeriasOptions(state);
  const modeLabel = state.sellOneThird
    ? t.sellOnText.replaceAll('{sold}', String(cur.soldDays)).replaceAll('{rest}', String(cur.restDays))
    : t.sellOffText.replaceAll('{days}', String(cur.entitledDays));
  const text = t.summaryTemplate
    .replaceAll('{year}', state.taxYear)
    .replaceAll('{salary}', formatBrl(state.salary))
    .replaceAll('{mode}', modeLabel)
    .replaceAll('{net}', formatBrl(cur.netPayout))
    .replaceAll('{abono}', formatBrl(cur.abonoTotal))
    .replaceAll('{inss}', formatBrl(cur.inss))
    .replaceAll('{irrf}', formatBrl(cur.irrf))
    .replaceAll('{saved}', formatBrl(cmp.taxSaved));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
