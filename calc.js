/* Single-engine calc.js backed by calculator-kit (calc-kit.js + calc-descriptor.js).
 * Source of truth: tools/calculator-kit/descriptor.json -> PP 35/2021 & PP 68/2009.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) Object.assign(root, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, root => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('id-pesangon: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);
  const PRIMARY_RULE_SET = DESC.ruleSets[0];
  const PRIMARY_PARAMS = DESC.params[PRIMARY_RULE_SET.paramsRef];

  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    jurisdiction: DESC.LAW_META.jurisdiction,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    checkedAt: DESC.LAW_META.checkedAt,
    timeZone: DESC.LAW_META.timeZone
  });

  const STORAGE_KEYS = Object.freeze({
    language: 'id-pesangon.language',
    legacyStateV1: 'id-pesangon.state.v1',
    stateV2: 'id-pesangon.state.v2'
  });

  const REASON_MULTIPLIERS = Object.freeze([0.5, 0.75, 1, 1.75, 2]);

  const PPH21_BRACKETS = Object.freeze(
    PRIMARY_PARAMS.pph21Tiers.map((tier, idx, arr) => ({
      min: idx === 0 ? 0 : Number(arr[idx - 1].upTo),
      max: tier.upTo === null ? Infinity : Number(tier.upTo),
      rate: Number(tier.rateNum) / 100
    }))
  );

  const DEFAULT_STATE = Object.freeze({
    schemaVersion: 2,
    monthlyWage: '8000000',
    tenureYears: '6',
    tenureMonths: '0',
    multiplier: '1',
    leaveDays: '6',
    uphWorkdays: '21',
    otherUph: '0'
  });

  function checkReviewDue(now = new Date()) {
    const info = CK.resolveUiEvaluationDate(DESC, undefined, now);
    return {
      status: info.status,
      evaluationDate: info.evaluationDate,
      ruleSetId: info.ruleSetId,
      reviewDue: Boolean(info.reviewDue),
      dueDate: LAW_META.reviewDue,
      localDate: info.localDate,
      staleRuleFallback: Boolean(info.staleRuleFallback)
    };
  }

  function toNumOrStr(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function clampLegacy(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  // Legacy normalization helper (preserved for compatibility & v1 migration only; live inputs use strict evaluate()).
  function normalizeConfig(input = {}) {
    const monthlyWage = Math.round(clampLegacy(input.monthlyWage, 0, 1000000000, 8000000));
    const totalMonths = Math.min(
      600,
      Math.round(clampLegacy(input.tenureYears, 0, 50, 6)) * 12 +
        Math.round(clampLegacy(input.tenureMonths, 0, 600, 0))
    );
    const tenureYears = Math.floor(totalMonths / 12);
    const tenureMonths = totalMonths % 12;
    const rawMult = Number(input.multiplier);
    const multiplier = REASON_MULTIPLIERS.includes(rawMult) ? rawMult : 1;
    const leaveDays = Math.round(clampLegacy(input.leaveDays, 0, 60, 6));
    const uphWorkdays = Number(input.uphWorkdays) === 25 ? 25 : 21;
    const otherUph = Math.round(clampLegacy(input.otherUph, 0, 1000000000, 0));
    return {
      monthlyWage,
      tenureYears,
      tenureMonths,
      multiplier,
      leaveDays,
      uphWorkdays,
      otherUph
    };
  }

  function toCanonicalInput(input = {}) {
    const asStr = (val, fallback) => {
      if (val === undefined) return fallback;
      if (val === null) return '';
      if (typeof val === 'bigint') return val.toString();
      if (typeof val === 'number') return Number.isFinite(val) ? String(val) : 'NaN';
      return String(val);
    };
    return {
      monthlyWage: asStr(input.monthlyWage, DEFAULT_STATE.monthlyWage),
      tenureYears: asStr(input.tenureYears, DEFAULT_STATE.tenureYears),
      tenureMonths: asStr(input.tenureMonths, DEFAULT_STATE.tenureMonths),
      multiplier: asStr(input.multiplier, DEFAULT_STATE.multiplier),
      leaveDays: asStr(input.leaveDays, DEFAULT_STATE.leaveDays),
      uphWorkdays: asStr(input.uphWorkdays, DEFAULT_STATE.uphWorkdays),
      otherUph: asStr(input.otherUph, DEFAULT_STATE.otherUph)
    };
  }

  function evaluate(input, options = {}) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, actionsAllowed: false, reason: 'invalid-input', errorField: 'monthlyWage', reviewDue: false };
    }
    const review = checkReviewDue(options.now || new Date());
    const explicitDate = options.evaluationDate;
    const evalDate = explicitDate !== undefined
      ? explicitDate
      : (review.status === 'ok' || review.status === 'historicalReference' ? review.evaluationDate : LAW_META.effectiveFrom);
    const canonical = toCanonicalInput(input);
    const res = engine.evaluate(canonical, { evaluationDate: evalDate, now: options.now || new Date() });

    if (!res || !res.actionsAllowed) {
      return {
        ok: false,
        actionsAllowed: false,
        reason: res?.reason || 'validation-error',
        errorField: res?.errorField || 'monthlyWage',
        ruleSetId: res?.ruleSetId || PRIMARY_RULE_SET.id,
        evaluationDate: evalDate,
        reviewDue: review.reviewDue,
        snapshot: null
      };
    }

    const out = res.snapshot.outputs;
    const grossTotal = toNumOrStr(out.grossTotal);
    const pph21TotalTax = toNumOrStr(out.pph21TotalTax);
    const effectiveRate = out.grossTotal > 0n ? Number(out.pph21TotalTax) / Number(out.grossTotal) : 0;
    const brackets = PPH21_BRACKETS.map((b, idx) => ({
      min: b.min,
      max: b.max,
      rate: b.rate,
      taxable: toNumOrStr(out['tSlice' + idx]),
      tax: toNumOrStr(out['tTax' + idx])
    }));

    return {
      ok: true,
      actionsAllowed: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewDue: review.reviewDue,
      config: {
        monthlyWage: Number(canonical.monthlyWage),
        tenureYears: Number(out.normalizedYears),
        tenureMonths: Number(out.normalizedMonths),
        multiplier: Number(canonical.multiplier),
        leaveDays: Number(canonical.leaveDays),
        uphWorkdays: Number(canonical.uphWorkdays),
        otherUph: Number(canonical.otherUph)
      },
      normalizedYears: toNumOrStr(out.normalizedYears),
      normalizedMonths: toNumOrStr(out.normalizedMonths),
      tenureCapped: Boolean(out.tenureCapped),
      upBaseMonths: toNumOrStr(out.upBaseMonths),
      upmkBaseMonths: toNumOrStr(out.upmkBaseMonths),
      upMonthsPct: toNumOrStr(out.upMonthsPct),
      upEffectiveMonths: Number(out.upMonthsPct) / 100,
      uangPesangon: toNumOrStr(out.uangPesangon),
      upmk: toNumOrStr(out.upmk),
      leaveComp: toNumOrStr(out.leaveComp),
      uph: toNumOrStr(out.uph),
      grossTotal,
      pph21: {
        gross: grossTotal,
        totalTax: pph21TotalTax,
        effectiveRate,
        brackets
      },
      pph21TotalTax,
      tSlice0: toNumOrStr(out.tSlice0),
      tTax0: toNumOrStr(out.tTax0),
      tSlice1: toNumOrStr(out.tSlice1),
      tTax1: toNumOrStr(out.tTax1),
      tSlice2: toNumOrStr(out.tSlice2),
      tTax2: toNumOrStr(out.tTax2),
      tSlice3: toNumOrStr(out.tSlice3),
      tTax3: toNumOrStr(out.tTax3),
      netTotal: toNumOrStr(out.netTotal),
      snapshot: res.snapshot
    };
  }

  function getUpBaseMonths(tenureYears, tenureMonths = 0) {
    const total = Math.max(0, Math.min(600, Math.round(Number(tenureYears) || 0) * 12 + Math.round(Number(tenureMonths) || 0)));
    const res = engine.evaluate(
      {
        monthlyWage: '0',
        tenureYears: String(Math.floor(total / 12)),
        tenureMonths: String(total % 12),
        multiplier: '1',
        leaveDays: '0',
        uphWorkdays: '21',
        otherUph: '0'
      },
      { evaluationDate: LAW_META.effectiveFrom }
    );
    return Number(res.snapshot.outputs.upBaseMonths);
  }

  function getUpmkBaseMonths(tenureYears, tenureMonths = 0) {
    const total = Math.max(0, Math.min(600, Math.round(Number(tenureYears) || 0) * 12 + Math.round(Number(tenureMonths) || 0)));
    const res = engine.evaluate(
      {
        monthlyWage: '0',
        tenureYears: String(Math.floor(total / 12)),
        tenureMonths: String(total % 12),
        multiplier: '1',
        leaveDays: '0',
        uphWorkdays: '21',
        otherUph: '0'
      },
      { evaluationDate: LAW_META.effectiveFrom }
    );
    return Number(res.snapshot.outputs.upmkBaseMonths);
  }

  // Exact BigInt progressive PPh 21 derived directly from descriptor.json pph21Tiers (zero drift, arbitrary gross).
  function computeFinalPPh21(grossAmount) {
    let grossBig = 0n;
    if (typeof grossAmount === 'bigint') {
      grossBig = grossAmount > 0n ? grossAmount : 0n;
    } else {
      const n = Number(grossAmount);
      grossBig = Number.isFinite(n) && n > 0 ? BigInt(Math.round(n)) : 0n;
    }
    let prev = 0n;
    let totalTax = 0n;
    const brackets = PRIMARY_PARAMS.pph21Tiers.map(tier => {
      const upper = tier.upTo === null ? null : BigInt(tier.upTo);
      const rateNum = BigInt(tier.rateNum);
      const over = grossBig > prev ? grossBig - prev : 0n;
      const cap = upper === null ? over : (upper - prev);
      const taxable = over < cap ? over : cap;
      const tax = CK.divRoundBigInt(taxable * rateNum, 100n, 'HALF_UP');
      totalTax += tax;
      const entry = {
        min: Number(prev),
        max: upper === null ? Infinity : Number(upper),
        rate: Number(rateNum) / 100,
        taxable: toNumOrStr(taxable),
        tax: toNumOrStr(tax)
      };
      if (upper !== null) prev = upper;
      return entry;
    });
    const effectiveRate = grossBig > 0n ? Number(totalTax) / Number(grossBig) : 0;
    return {
      gross: toNumOrStr(grossBig),
      totalTax: toNumOrStr(totalTax),
      effectiveRate,
      brackets
    };
  }

  function computeSeverance(input = {}, options = {}) {
    return evaluate(input, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    if (raw.schemaVersion !== 2) return false;
    for (const k of ['monthlyWage', 'tenureYears', 'tenureMonths', 'multiplier', 'leaveDays', 'uphWorkdays', 'otherUph']) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string') return false;
    }
    return evaluate(raw, { evaluationDate: LAW_META.effectiveFrom }).ok === true;
  }

  function transformV1ToV2(v1) {
    if (!v1 || typeof v1 !== 'object' || Array.isArray(v1)) {
      throw new Error('Invalid legacy v1 state');
    }
    const norm = normalizeConfig(v1);
    return {
      schemaVersion: 2,
      monthlyWage: String(norm.monthlyWage),
      tenureYears: String(norm.tenureYears),
      tenureMonths: String(norm.tenureMonths),
      multiplier: String(norm.multiplier),
      leaveDays: String(norm.leaveDays),
      uphWorkdays: String(norm.uphWorkdays),
      otherUph: String(norm.otherUph)
    };
  }

  function projectV2ToV1(v2) {
    if (!isValidStateV2(v2)) {
      return { lossless: false, v1State: null };
    }
    const norm = normalizeConfig(v2);
    return {
      lossless: true,
      v1State: {
        schemaVersion: 1,
        monthlyWage: norm.monthlyWage,
        tenureYears: norm.tenureYears,
        tenureMonths: norm.tenureMonths,
        multiplier: norm.multiplier,
        leaveDays: norm.leaveDays,
        uphWorkdays: norm.uphWorkdays,
        otherUph: norm.otherUph
      }
    };
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    REASON_MULTIPLIERS,
    PPH21_BRACKETS,
    DEFAULT_STATE,
    checkReviewDue,
    normalizeConfig,
    getUpBaseMonths,
    getUpmkBaseMonths,
    computeFinalPPh21,
    computeSeverance,
    evaluate,
    isValidStateV2,
    transformV1ToV2,
    projectV2ToV1
  });
});
