'use strict';

const el = id => document.getElementById(id);
const storageKey = STORAGE_KEYS.language;
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DERIVED_IDS = [
  'netTotalValue', 'heroSubMetric', 'taxTotalValue',
  'bdUp', 'bdUpSub', 'bdUpmk', 'bdUpmkSub', 'bdUph', 'bdUphSub', 'bdTax', 'bdTaxSub',
  'tSlice0', 'tTax0', 'tSlice1', 'tTax1', 'tSlice2', 'tTax2', 'tSlice3', 'tTax3'
];

const INPUT_MAP = {
  monthlyWage: 'wage',
  tenureYears: 'tenureYears',
  tenureMonths: 'tenureMonths',
  leaveDays: 'leaveDays',
  otherUph: 'otherUph'
};

const safeStore = CalculatorKit.createRevisionSafeStorage({
  appId: 'id-pesangon',
  legacyKey: STORAGE_KEYS.legacyStateV1,
  v2Key: STORAGE_KEYS.stateV2,
  targetSchemaVersion: 2,
  defaultState: { ...DEFAULT_STATE },
  validateV2: isValidStateV2,
  transformV1ToV2,
  projectV2ToV1
});

const loaded = safeStore.load();
let draftState = { ...loaded.state };
let lastValidResult = evaluate(draftState);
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

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatIDR(amount) {
  return 'Rp ' + Math.round(Number(amount)).toLocaleString('id-ID');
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
    const params = new URLSearchParams({ app: 'id-pesangon', v: ver, lang: code });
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

function renderChart(res) {
  const svg = el('breakdownSvg');
  if (!svg) return;
  const W = 640;
  const padX = 12;
  const barW = W - padX * 2;
  const topY = 12;
  const botY = 46;
  const barH = 24;
  const nodes = [
    svgEl('rect', { x: padX, y: topY, width: barW, height: barH, rx: 6, fill: '#e2e0d5' }),
    svgEl('rect', { x: padX, y: botY, width: barW, height: barH, rx: 6, fill: '#e2e0d5' })
  ];

  if (!res || !res.ok) {
    nodes.push(svgEl('text', { x: padX + 8, y: topY + 16, fill: '#5b665e', 'font-size': 11.5, 'font-weight': 600 }, '—'));
    svg.replaceChildren(...nodes);
    return;
  }

  const total = Math.max(1, res.grossTotal);
  const upW = (res.uangPesangon / total) * barW;
  const upmkW = (res.upmk / total) * barW;
  const uphW = Math.max(0, barW - upW - upmkW);

  if (res.grossTotal > 0) {
    let cx = padX;
    if (upW > 0.5) {
      nodes.push(svgEl('rect', { x: cx, y: topY, width: upW, height: barH, rx: 4, fill: '#2f5746' }));
      cx += upW;
    }
    if (upmkW > 0.5) {
      nodes.push(svgEl('rect', { x: cx, y: topY, width: upmkW, height: barH, rx: 2, fill: '#517d68' }));
      cx += upmkW;
    }
    if (uphW > 0.5) {
      nodes.push(svgEl('rect', { x: cx, y: topY, width: uphW, height: barH, rx: 4, fill: '#8d9f87' }));
    }
  }

  const netW = res.grossTotal > 0 ? (res.netTotal / total) * barW : 0;
  const taxW = res.grossTotal > 0 ? Math.max(0, barW - netW) : 0;
  if (netW > 0.5) {
    nodes.push(svgEl('rect', { x: padX, y: botY, width: netW, height: barH, rx: 4, fill: '#2f5746', 'fill-opacity': 0.85 }));
  }
  if (taxW > 0.5) {
    nodes.push(svgEl('rect', { x: padX + netW, y: botY, width: taxW, height: barH, rx: 4, fill: '#a63429' }));
  }

  const netPct = res.grossTotal > 0 ? ((res.netTotal / res.grossTotal) * 100).toFixed(1) : '100.0';
  const taxPct = res.grossTotal > 0 ? ((res.pph21.totalTax / res.grossTotal) * 100).toFixed(1) : '0.0';
  nodes.push(svgEl('text', {
    x: padX + 8, y: topY + 16, fill: res.grossTotal > 0 ? '#fffef9' : '#5b665e',
    'font-size': 11.5, 'font-weight': 600
  }, `Gross: ${formatIDR(res.grossTotal)}`));

  nodes.push(svgEl('text', {
    x: padX + 8, y: botY + 16, fill: netW > 130 ? '#fffef9' : '#252f28',
    'font-size': 11.5, 'font-weight': 600
  }, `Net: ${netPct}% · PPh 21: ${taxPct}%`));

  svg.replaceChildren(...nodes);
}

function clearFieldInvalidFlags() {
  for (const id of Object.values(INPUT_MAP)) {
    const node = el(id);
    if (node) node.removeAttribute('aria-invalid');
  }
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const reviewInfo = checkReviewDue(new Date());
  const reviewBanner = el('reviewBanner');
  if (reviewBanner) reviewBanner.hidden = !reviewInfo.reviewDue;

  const res = evaluate(draftState);
  clearFieldInvalidFlags();

  for (const [key, id] of Object.entries(INPUT_MAP)) {
    const node = el(id);
    if (node && document.activeElement !== node) node.value = String(draftState[key] ?? '');
  }

  const wageNum = Number(draftState.monthlyWage);
  el('wageDisplay').textContent = draftState.monthlyWage !== '' && Number.isFinite(wageNum) && wageNum >= 0
    ? formatIDR(wageNum)
    : '—';

  for (const btn of document.querySelectorAll('.pill-sm[data-wage]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.wage === String(draftState.monthlyWage)));
  }
  for (const btn of document.querySelectorAll('.seg-btn[data-mult]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mult === String(draftState.multiplier)));
  }
  for (const btn of document.querySelectorAll('.rule-btn[data-uph-days]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.uphDays === String(draftState.uphWorkdays)));
  }

  const statusPill = el('statusPill');
  const inputError = el('inputError');
  const copyBtn = el('copySummary');
  const tenureHint = el('tenureHint');

  if (!res.ok) {
    lastValidResult = null;
    CalculatorKit.retractDerivedOutputs(DERIVED_IDS, { placeholder: '—', doc: document });
    el('tierSummary').textContent = '—';
    if (tenureHint) tenureHint.textContent = t.tenureRolloverHint;
    statusPill.dataset.status = 'invalid';
    statusPill.textContent = t.statusInvalid;
    inputError.hidden = false;
    copyBtn.disabled = true;
    const errId = INPUT_MAP[res.errorField];
    if (errId && el(errId)) el(errId).setAttribute('aria-invalid', 'true');
    renderChart(null);
    return;
  }

  lastValidResult = res;
  inputError.hidden = true;
  copyBtn.disabled = false;
  if (tenureHint) {
    tenureHint.textContent = res.tenureCapped ? t.tenureCappedNote : t.tenureRolloverHint;
  }

  el('netTotalValue').textContent = formatIDR(res.netTotal);
  const effPct = (res.pph21.effectiveRate * 100).toFixed(2);
  el('heroSubMetric').textContent =
    `Gross ${formatIDR(res.grossTotal)} · ${res.upEffectiveMonths}× UP + ${res.upmkBaseMonths}× UPMK`;
  el('taxTotalValue').textContent = `${formatIDR(res.pph21.totalTax)} (${effPct}%)`;

  if (res.pph21.totalTax === 0) {
    statusPill.dataset.status = 'zero';
    statusPill.textContent = t.statusZeroTax;
  } else {
    statusPill.dataset.status = 'taxed';
    statusPill.textContent = t.statusTaxed;
  }

  el('tierSummary').textContent =
    `UP: ${res.upBaseMonths}×${res.config.multiplier}=${res.upEffectiveMonths} mo · UPMK: ${res.upmkBaseMonths} mo`;

  el('bdUp').textContent = formatIDR(res.uangPesangon);
  el('bdUpSub').textContent = `${res.upBaseMonths} mo × ${res.config.multiplier}×`;

  el('bdUpmk').textContent = formatIDR(res.upmk);
  el('bdUpmkSub').textContent = res.upmkBaseMonths > 0 ? `${res.upmkBaseMonths} mo (1×)` : '< 3 yr (0 mo)';

  el('bdUph').textContent = formatIDR(res.uph);
  el('bdUphSub').textContent = `${res.config.leaveDays}/${res.config.uphWorkdays} mo + ${formatIDR(res.config.otherUph)}`;

  el('bdTax').textContent = formatIDR(res.pph21.totalTax);
  el('bdTaxSub').textContent = `${effPct}% eff.`;

  res.pph21.brackets.forEach((b, idx) => {
    el('tSlice' + idx).textContent = formatIDR(b.taxable);
    el('tTax' + idx).textContent = formatIDR(b.tax);
  });

  renderChart(res);
}

function commitIfValid() {
  const res = evaluate(draftState);
  if (!res.ok) return;
  const normalized = {
    schemaVersion: 2,
    monthlyWage: String(res.config.monthlyWage),
    tenureYears: String(res.config.tenureYears),
    tenureMonths: String(res.config.tenureMonths),
    multiplier: String(res.config.multiplier),
    leaveDays: String(res.config.leaveDays),
    uphWorkdays: String(res.config.uphWorkdays),
    otherUph: String(res.config.otherUph)
  };
  const saved = safeStore.save(normalized);
  if (saved && saved.conflict) {
    showToast(messages[currentLang()].storageConflict, { durationMs: 2800 });
  }
}

function updateField(field, rawValue, { normalize = false } = {}) {
  draftState = { ...draftState, [field]: String(rawValue) };
  const res = evaluate(draftState);
  if (res.ok && normalize) {
    draftState = {
      schemaVersion: 2,
      monthlyWage: String(res.config.monthlyWage),
      tenureYears: String(res.config.tenureYears),
      tenureMonths: String(res.config.tenureMonths),
      multiplier: String(res.config.multiplier),
      leaveDays: String(res.config.leaveDays),
      uphWorkdays: String(res.config.uphWorkdays),
      otherUph: String(res.config.otherUph)
    };
  }
  if (res.ok) commitIfValid();
  render();
}

function numericBase(field, fallback) {
  const n = Number(draftState[field]);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

// Event bindings
el('wage').addEventListener('input', () => updateField('monthlyWage', el('wage').value));
el('wage').addEventListener('blur', () => {
  const res = evaluate(draftState);
  if (res.ok) el('wage').value = String(res.config.monthlyWage);
});
el('wageDown').onclick = () => updateField('monthlyWage', Math.max(0, numericBase('monthlyWage', 0) - 500000), { normalize: true });
el('wageUp').onclick = () => updateField('monthlyWage', Math.min(1000000000, numericBase('monthlyWage', 0) + 500000), { normalize: true });

for (const btn of document.querySelectorAll('.pill-sm[data-wage]')) {
  btn.onclick = () => updateField('monthlyWage', btn.dataset.wage, { normalize: true });
}

el('tenureYears').addEventListener('input', () => updateField('tenureYears', el('tenureYears').value));
el('tenureYears').addEventListener('blur', () => {
  const res = evaluate(draftState);
  if (res.ok) {
    draftState = { ...draftState, tenureYears: String(res.config.tenureYears), tenureMonths: String(res.config.tenureMonths) };
    el('tenureYears').value = draftState.tenureYears;
    el('tenureMonths').value = draftState.tenureMonths;
  }
});
el('yearsDown').onclick = () => updateField('tenureYears', Math.max(0, numericBase('tenureYears', 0) - 1), { normalize: true });
el('yearsUp').onclick = () => updateField('tenureYears', Math.min(50, numericBase('tenureYears', 0) + 1), { normalize: true });

el('tenureMonths').addEventListener('input', () => updateField('tenureMonths', el('tenureMonths').value));
el('tenureMonths').addEventListener('change', () => {
  const res = evaluate(draftState);
  if (res.ok) {
    draftState = { ...draftState, tenureYears: String(res.config.tenureYears), tenureMonths: String(res.config.tenureMonths) };
    el('tenureYears').value = draftState.tenureYears;
    el('tenureMonths').value = draftState.tenureMonths;
    render();
  }
});
el('tenureMonths').addEventListener('blur', () => {
  const res = evaluate(draftState);
  if (res.ok) {
    draftState = { ...draftState, tenureYears: String(res.config.tenureYears), tenureMonths: String(res.config.tenureMonths) };
    el('tenureYears').value = draftState.tenureYears;
    el('tenureMonths').value = draftState.tenureMonths;
  }
});
el('monthsDown').onclick = () => {
  const y = numericBase('tenureYears', 0);
  const m = numericBase('tenureMonths', 0);
  if (m > 0) updateField('tenureMonths', m - 1, { normalize: true });
  else if (y > 0) {
    draftState = { ...draftState, tenureYears: String(y - 1), tenureMonths: '11' };
    commitIfValid();
    render();
  }
};
el('monthsUp').onclick = () => {
  const y = numericBase('tenureYears', 0);
  const m = numericBase('tenureMonths', 0);
  if (y * 12 + m >= 600) return;
  updateField('tenureMonths', m + 1, { normalize: true });
};

for (const btn of document.querySelectorAll('.seg-btn[data-mult]')) {
  btn.onclick = () => updateField('multiplier', btn.dataset.mult, { normalize: true });
}

el('leaveDays').addEventListener('input', () => updateField('leaveDays', el('leaveDays').value));
el('leaveDays').addEventListener('blur', () => {
  const res = evaluate(draftState);
  if (res.ok) el('leaveDays').value = String(res.config.leaveDays);
});
el('leaveDown').onclick = () => updateField('leaveDays', Math.max(0, numericBase('leaveDays', 0) - 1), { normalize: true });
el('leaveUp').onclick = () => updateField('leaveDays', Math.min(60, numericBase('leaveDays', 0) + 1), { normalize: true });

el('otherUph').addEventListener('input', () => updateField('otherUph', el('otherUph').value));
el('otherUph').addEventListener('blur', () => {
  const res = evaluate(draftState);
  if (res.ok) el('otherUph').value = String(res.config.otherUph);
});
el('uphDown').onclick = () => updateField('otherUph', Math.max(0, numericBase('otherUph', 0) - 500000), { normalize: true });
el('uphUp').onclick = () => updateField('otherUph', Math.min(1000000000, numericBase('otherUph', 0) + 500000), { normalize: true });

for (const btn of document.querySelectorAll('.rule-btn[data-uph-days]')) {
  btn.onclick = () => updateField('uphWorkdays', btn.dataset.uphDays, { normalize: true });
}

el('copySummary').onclick = async () => {
  if (!lastValidResult || !lastValidResult.ok) return;
  const t = messages[currentLang()];
  const res = lastValidResult;
  const text = [
    `${t.appTitle} (${RELEASE})`,
    `Wage: ${formatIDR(res.config.monthlyWage)} | Tenure: ${res.config.tenureYears}y ${res.config.tenureMonths}m | Reason: ${res.config.multiplier}x`,
    `UP: ${formatIDR(res.uangPesangon)} (${res.upEffectiveMonths} mo)`,
    `UPMK: ${formatIDR(res.upmk)} (${res.upmkBaseMonths} mo)`,
    `UPH: ${formatIDR(res.uph)} (${res.config.leaveDays}/${res.config.uphWorkdays} mo + ${formatIDR(res.config.otherUph)})`,
    `Gross: ${formatIDR(res.grossTotal)}`,
    `Final PPh 21: ${formatIDR(res.pph21.totalTax)}`,
    `Net Take-Home: ${formatIDR(res.netTotal)}`
  ].join('\n');

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    showToast(t.copied);
  } catch {
    showToast(t.shareFailed);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...draftState };
  draftState = { ...DEFAULT_STATE };
  commitIfValid();
  render();
  showToast(messages[currentLang()].resetDone, { canUndo: true, durationMs: 3600 });
};

el('undoBtn').onclick = () => {
  if (!lastUndoSnapshot) return;
  draftState = { ...lastUndoSnapshot };
  lastUndoSnapshot = null;
  commitIfValid();
  render();
  showToast(messages[currentLang()].restored);
};

translate();
