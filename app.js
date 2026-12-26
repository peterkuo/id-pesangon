'use strict';

const el = id => document.getElementById(id);
const storageKey = 'id-pesangon.language';
const stateKey = 'id-pesangon.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  monthlyWage: 8000000,
  tenureYears: 6,
  tenureMonths: 0,
  multiplier: 1,
  leaveDays: 6,
  uphWorkdays: 21,
  otherUph: 0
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

function formatIDR(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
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
  const H = 86;
  const padX = 12;
  const barW = W - padX * 2;
  const nodes = [];
  const total = Math.max(1, res.grossTotal);

  // Top bar: Gross composition (Pesangon + UPMK + UPH)
  const upW = (res.uangPesangon / total) * barW;
  const upmkW = (res.upmk / total) * barW;
  const uphW = Math.max(0, barW - upW - upmkW);
  const topY = 14;
  const barH = 24;

  nodes.push(svgEl('rect', { x: padX, y: topY, width: barW, height: barH, rx: 6, fill: '#e2e0d5' }));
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

  // Bottom bar: Net Take-Home vs Final PPh 21
  const botY = 48;
  const netW = res.grossTotal > 0 ? (res.netTotal / total) * barW : 0;
  const taxW = res.grossTotal > 0 ? Math.max(0, barW - netW) : 0;
  nodes.push(svgEl('rect', { x: padX, y: botY, width: barW, height: barH, rx: 6, fill: '#e2e0d5' }));
  if (netW > 0.5) {
    nodes.push(svgEl('rect', { x: padX, y: botY, width: netW, height: barH, rx: 4, fill: '#2f5746', 'fill-opacity': 0.85 }));
  }
  if (taxW > 0.5) {
    nodes.push(svgEl('rect', { x: padX + netW, y: botY, width: taxW, height: barH, rx: 4, fill: '#a63429' }));
  }

  // Labels inside bars when wide enough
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

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = computeSeverance(state);

  // Sync form inputs cleanly without stomping active focus
  const wageInput = el('wage');
  if (document.activeElement !== wageInput) wageInput.value = String(state.monthlyWage);
  el('wageDisplay').textContent = formatIDR(state.monthlyWage);

  const yearsInput = el('tenureYears');
  if (document.activeElement !== yearsInput) yearsInput.value = String(state.tenureYears);
  const monthsInput = el('tenureMonths');
  if (document.activeElement !== monthsInput) monthsInput.value = String(state.tenureMonths);

  const leaveInput = el('leaveDays');
  if (document.activeElement !== leaveInput) leaveInput.value = String(state.leaveDays);
  const otherUphInput = el('otherUph');
  if (document.activeElement !== otherUphInput) otherUphInput.value = String(state.otherUph);

  for (const btn of document.querySelectorAll('.pill-sm[data-wage]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.wage) === state.monthlyWage));
  }
  for (const btn of document.querySelectorAll('.seg-btn[data-mult]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.mult) === state.multiplier));
  }
  for (const btn of document.querySelectorAll('.rule-btn[data-uph-days]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.uphDays) === state.uphWorkdays));
  }

  // Hero card
  el('netTotalValue').textContent = formatIDR(res.netTotal);
  const effPct = (res.pph21.effectiveRate * 100).toFixed(2);
  el('heroSubMetric').textContent =
    `Gross ${formatIDR(res.grossTotal)} · ${res.upEffectiveMonths}× UP + ${res.upmkBaseMonths}× UPMK`;
  el('taxTotalValue').textContent = `${formatIDR(res.pph21.totalTax)} (${effPct}%)`;

  const statusPill = el('statusPill');
  if (res.pph21.totalTax === 0) {
    statusPill.dataset.status = 'zero';
    statusPill.textContent = t.statusZeroTax;
  } else {
    statusPill.dataset.status = 'taxed';
    statusPill.textContent = t.statusTaxed;
  }

  el('tierSummary').textContent =
    `UP: ${res.upBaseMonths}×${state.multiplier}=${res.upEffectiveMonths} mo · UPMK: ${res.upmkBaseMonths} mo`;

  // Breakdown cells
  el('bdUp').textContent = formatIDR(res.uangPesangon);
  el('bdUpSub').textContent = `${res.upBaseMonths} mo × ${state.multiplier}×`;

  el('bdUpmk').textContent = formatIDR(res.upmk);
  el('bdUpmkSub').textContent = res.upmkBaseMonths > 0 ? `${res.upmkBaseMonths} mo (1×)` : '< 3 yr (0 mo)';

  el('bdUph').textContent = formatIDR(res.uph);
  el('bdUphSub').textContent = `${state.leaveDays}/${state.uphWorkdays} mo + ${formatIDR(state.otherUph)}`;

  el('bdTax').textContent = formatIDR(res.pph21.totalTax);
  el('bdTaxSub').textContent = `${effPct}% eff.`;

  // Tax brackets
  res.pph21.brackets.forEach((b, idx) => {
    el('tSlice' + idx).textContent = formatIDR(b.taxable);
    el('tTax' + idx).textContent = formatIDR(b.tax);
  });

  renderChart(res);
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

// Event bindings
el('wage').addEventListener('input', () => {
  const val = Number(el('wage').value);
  if (Number.isFinite(val)) updateState({ monthlyWage: val });
});
el('wageDown').onclick = () => updateState({ monthlyWage: Math.max(0, state.monthlyWage - 500000) });
el('wageUp').onclick = () => updateState({ monthlyWage: state.monthlyWage + 500000 });

for (const btn of document.querySelectorAll('.pill-sm[data-wage]')) {
  btn.onclick = () => updateState({ monthlyWage: Number(btn.dataset.wage) });
}

el('tenureYears').addEventListener('input', () => {
  const val = Number(el('tenureYears').value);
  if (Number.isFinite(val)) updateState({ tenureYears: val });
});
el('yearsDown').onclick = () => updateState({ tenureYears: Math.max(0, state.tenureYears - 1) });
el('yearsUp').onclick = () => updateState({ tenureYears: Math.min(50, state.tenureYears + 1) });

el('tenureMonths').addEventListener('input', () => {
  const val = Number(el('tenureMonths').value);
  if (Number.isFinite(val)) updateState({ tenureMonths: val });
});
el('monthsDown').onclick = () => {
  if (state.tenureMonths > 0) updateState({ tenureMonths: state.tenureMonths - 1 });
  else if (state.tenureYears > 0) updateState({ tenureYears: state.tenureYears - 1, tenureMonths: 11 });
};
el('monthsUp').onclick = () => {
  if (state.tenureMonths < 11) updateState({ tenureMonths: state.tenureMonths + 1 });
  else if (state.tenureYears < 50) updateState({ tenureYears: state.tenureYears + 1, tenureMonths: 0 });
};

for (const btn of document.querySelectorAll('.seg-btn[data-mult]')) {
  btn.onclick = () => updateState({ multiplier: Number(btn.dataset.mult) });
}

el('leaveDays').addEventListener('input', () => {
  const val = Number(el('leaveDays').value);
  if (Number.isFinite(val)) updateState({ leaveDays: val });
});
el('leaveDown').onclick = () => updateState({ leaveDays: Math.max(0, state.leaveDays - 1) });
el('leaveUp').onclick = () => updateState({ leaveDays: Math.min(60, state.leaveDays + 1) });

el('otherUph').addEventListener('input', () => {
  const val = Number(el('otherUph').value);
  if (Number.isFinite(val)) updateState({ otherUph: val });
});
el('uphDown').onclick = () => updateState({ otherUph: Math.max(0, state.otherUph - 500000) });
el('uphUp').onclick = () => updateState({ otherUph: state.otherUph + 500000 });

for (const btn of document.querySelectorAll('.rule-btn[data-uph-days]')) {
  btn.onclick = () => updateState({ uphWorkdays: Number(btn.dataset.uphDays) });
}

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeSeverance(state);
  const text = [
    `${t.appTitle} (${RELEASE})`,
    `Wage: ${formatIDR(state.monthlyWage)} | Tenure: ${state.tenureYears}y ${state.tenureMonths}m | Reason: ${state.multiplier}x`,
    `UP: ${formatIDR(res.uangPesangon)} (${res.upEffectiveMonths} mo)`,
    `UPMK: ${formatIDR(res.upmk)} (${res.upmkBaseMonths} mo)`,
    `UPH: ${formatIDR(res.uph)} (${state.leaveDays}/${state.uphWorkdays} mo + ${formatIDR(state.otherUph)})`,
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
  lastUndoSnapshot = { ...state };
  updateState(DEFAULT_STATE);
  showToast(messages[currentLang()].resetDone, { canUndo: true, durationMs: 3600 });
};

el('undoBtn').onclick = () => {
  if (!lastUndoSnapshot) return;
  const restore = lastUndoSnapshot;
  lastUndoSnapshot = null;
  updateState(restore);
  showToast(messages[currentLang()].restored);
};

translate();
