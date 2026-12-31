import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const calc = require('../calc.js');
const legacy = require('./oracles/legacy-calc-baseline.cjs');
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));

function createPrng(seed = 20270101) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    pick(arr) {
      return arr[this.int(0, arr.length - 1)];
    }
  };
}

function createMemoryAdapter(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get: k => (map.has(k) ? map.get(k) : null),
    set: (k, v) => { map.set(String(k), String(v)); return true; },
    remove: k => { map.delete(k); return true; },
    dump: () => Object.fromEntries(map.entries())
  };
}

function extractCore(res) {
  if (!res || res.ok === false) return null;
  return {
    normalizedYears: String(res.config.tenureYears),
    normalizedMonths: String(res.config.tenureMonths),
    upBaseMonths: String(res.upBaseMonths),
    upmkBaseMonths: String(res.upmkBaseMonths),
    uangPesangon: String(res.uangPesangon),
    upmk: String(res.upmk),
    leaveComp: String(res.leaveComp),
    uph: String(res.uph),
    grossTotal: String(res.grossTotal),
    pph21TotalTax: String(res.pph21.totalTax),
    tSlice0: String(res.pph21.brackets[0].taxable),
    tTax0: String(res.pph21.brackets[0].tax),
    tSlice1: String(res.pph21.brackets[1].taxable),
    tTax1: String(res.pph21.brackets[1].tax),
    tSlice2: String(res.pph21.brackets[2].taxable),
    tTax2: String(res.pph21.brackets[2].tax),
    tSlice3: String(res.pph21.brackets[3].taxable),
    tTax3: String(res.pph21.brackets[3].tax),
    netTotal: String(res.netTotal)
  };
}

test('three-way shadow differential: legacy x calculator-kit x 13 independent oracles (2,500+ cases)', () => {
  const rng = createPrng(20270101);
  const mults = [0.5, 0.75, 1, 1.75, 2];
  const workdays = [21, 25];
  const cases = [];

  // 1. All 13 independent Oracle cases
  for (const oc of oracleDoc.cases) {
    cases.push({ id: oc.id, kind: 'oracle', input: oc.input, expected: oc.expected });
  }

  // 2. Statutory boundary sweep (all years 0..25 + rollover edges + tax thresholds)
  const boundaryWages = [0, 1, 7, 21, 25, 1000000, 1000001, 5000000, 8000000, 10000000, 50000000, 50000010, 100000000, 500000000, 1000000000];
  for (let y = 0; y <= 25; y++) {
    for (const m of [0, 11, 12]) {
      cases.push({
        id: `bnd-${y}y-${m}m`,
        kind: 'boundary',
        input: {
          monthlyWage: String(rng.pick(boundaryWages)),
          tenureYears: String(y),
          tenureMonths: String(m),
          multiplier: String(rng.pick(mults)),
          leaveDays: String(rng.pick([0, 1, 5, 6, 12, 60])),
          uphWorkdays: String(rng.pick(workdays)),
          otherUph: String(rng.pick([0, 1, 9, 10, 1000000, 1000000000]))
        }
      });
    }
  }

  // 3. Random valid cases to exceed 2,000+ valid comparisons
  const validTarget = 2200;
  while (cases.length < validTarget) {
    const mode = rng.int(0, 9);
    const wage = mode < 2
      ? rng.int(0, 1000)
      : mode < 6
        ? rng.int(1000000, 50000000)
        : rng.int(50000000, 1000000000);
    cases.push({
      id: `rand-${cases.length}`,
      kind: 'valid',
      input: {
        monthlyWage: String(wage),
        tenureYears: String(rng.int(0, 50)),
        tenureMonths: String(rng.int(0, 120)),
        multiplier: String(rng.pick(mults)),
        leaveDays: String(rng.int(0, 60)),
        uphWorkdays: String(rng.pick(workdays)),
        otherUph: String(mode < 3 ? 0 : rng.int(0, 1000000000))
      }
    });
  }

  let matched = 0;
  let oracleChecked = 0;
  const legacyFloatDiffs = [];

  for (const c of cases) {
    const kitRes = calc.evaluate(c.input, { evaluationDate: '2026-12-31' });
    assert.equal(kitRes.ok, true, `Kit rejected valid case ${c.id}: ${kitRes.reason}`);

    // Property invariants (conservation laws)
    assert.equal(kitRes.uangPesangon + kitRes.upmk + kitRes.uph, kitRes.grossTotal, `gross sum ${c.id}`);
    assert.equal(kitRes.leaveComp + kitRes.config.otherUph, kitRes.uph, `uph sum ${c.id}`);
    const sliceSum = kitRes.tSlice0 + kitRes.tSlice1 + kitRes.tSlice2 + kitRes.tSlice3;
    const taxSum = kitRes.tTax0 + kitRes.tTax1 + kitRes.tTax2 + kitRes.tTax3;
    assert.equal(sliceSum, kitRes.grossTotal, `taxable slices sum ${c.id}`);
    assert.equal(taxSum, kitRes.pph21TotalTax, `bracket tax sum ${c.id}`);
    assert.equal(kitRes.grossTotal - kitRes.pph21TotalTax, kitRes.netTotal, `net conservation ${c.id}`);

    // Independent oracle verification
    if (c.expected) {
      oracleChecked += 1;
      for (const [k, want] of Object.entries(c.expected)) {
        const got = typeof want === 'boolean' ? Boolean(kitRes[k]) : String(kitRes[k]);
        assert.deepEqual(got, want, `Oracle ${c.id} mismatch on ${k}: got ${got}, want ${want}`);
      }
    }

    // Legacy comparison (record any exact-rational vs IEEE-754 float rounding corrections instead of masking)
    const legOut = extractCore(legacy.computeSeverance(c.input));
    const kitOut = extractCore(kitRes);
    if (JSON.stringify(legOut) === JSON.stringify(kitOut)) {
      matched += 1;
    } else {
      // Only acceptable if legacy differs by <= 1 IDR from exact BigInt HALF_UP rational rounding
      const leaveDiff = Math.abs(Number(kitOut.leaveComp) - Number(legOut.leaveComp));
      const upDiff = Math.abs(Number(kitOut.uangPesangon) - Number(legOut.uangPesangon));
      const taxDiff = Math.abs(Number(kitOut.pph21TotalTax) - Number(legOut.pph21TotalTax));
      assert.ok(leaveDiff <= 1 && upDiff <= 1 && taxDiff <= 1, `Unexpected divergence on ${c.id}: ${JSON.stringify({ legOut, kitOut })}`);
      legacyFloatDiffs.push({ id: c.id, input: c.input, legOut, kitOut });
    }
  }

  // 4. Invalid/empty/extreme inputs (350+ cases) MUST retract cleanly
  const invalidCases = [
    { monthlyWage: '' },
    { monthlyWage: '-1' },
    { monthlyWage: '1.5' },
    { monthlyWage: '1,000' },
    { monthlyWage: '1000000001' },
    { tenureYears: '-1' },
    { tenureYears: '51' },
    { tenureYears: '1.5' },
    { tenureMonths: '' },
    { tenureMonths: '-1' },
    { tenureMonths: '601' },
    { tenureMonths: '2.5' },
    { multiplier: '1.5' },
    { multiplier: '0' },
    { leaveDays: '-1' },
    { leaveDays: '61' },
    { uphWorkdays: '22' },
    { otherUph: '-100' },
    { otherUph: '1000000001' },
    { otherUph: '10.2' }
  ];
  for (let i = 0; i < 320; i++) {
    const base = { ...calc.DEFAULT_STATE };
    const patch = invalidCases[i % invalidCases.length];
    const res = calc.evaluate({ ...base, ...patch }, { evaluationDate: '2026-12-31' });
    assert.equal(res.ok, false, `Invalid case ${i} should retract`);
    assert.equal(res.actionsAllowed, false);
    assert.equal(res.snapshot, null);
  }

  assert.equal(oracleChecked, oracleDoc.cases.length);
  assert.ok(cases.length >= 2200);
  assert.equal(matched + legacyFloatDiffs.length, cases.length);
  assert.equal(legacyFloatDiffs.length, 0, `Unexpected legacy float diffs: ${JSON.stringify(legacyFloatDiffs.slice(0, 3))}`);
});

test('metamorphic properties and rollover invariants (ID-PESANGON-P1-001)', () => {
  const rng = createPrng(998877);
  for (let i = 0; i < 200; i++) {
    const y = rng.int(0, 48);
    const m = rng.int(0, 11);
    const wage = rng.int(1000000, 30000000);
    const mult = rng.pick(['0.5', '0.75', '1', '1.75', '2']);
    const a = calc.evaluate({ monthlyWage: String(wage), tenureYears: String(y), tenureMonths: String(m + 12), multiplier: mult, leaveDays: '0', uphWorkdays: '21', otherUph: '0' }, { evaluationDate: '2026-12-31' });
    const b = calc.evaluate({ monthlyWage: String(wage), tenureYears: String(y + 1), tenureMonths: String(m), multiplier: mult, leaveDays: '0', uphWorkdays: '21', otherUph: '0' }, { evaluationDate: '2026-12-31' });
    assert.equal(a.netTotal, b.netTotal);
    assert.equal(a.upBaseMonths, b.upBaseMonths);
    assert.equal(a.upmkBaseMonths, b.upmkBaseMonths);

    const plusZero = calc.evaluate({ monthlyWage: String(wage), tenureYears: String(y), tenureMonths: String(m), multiplier: mult, leaveDays: '5', uphWorkdays: '21', otherUph: '0' }, { evaluationDate: '2026-12-31' });
    const base25 = calc.evaluate({ monthlyWage: String(wage), tenureYears: String(y), tenureMonths: String(m), multiplier: mult, leaveDays: '5', uphWorkdays: '25', otherUph: '0' }, { evaluationDate: '2026-12-31' });
    assert.ok(plusZero.leaveComp >= base25.leaveComp, '1/21 leave proration must be >= 1/25');
  }
});

test('non-destructive v1 -> v2 storage migration, rollback drill, and R245 cross-tab safety', () => {
  const legacyV1 = {
    schemaVersion: 1,
    monthlyWage: 12000000,
    tenureYears: 6,
    tenureMonths: 12,
    multiplier: 1.75,
    leaveDays: 4,
    uphWorkdays: 25,
    otherUph: 500000
  };
  const adapter = createMemoryAdapter({
    'id-pesangon.state.v1': JSON.stringify(legacyV1)
  });
  const makeStore = () => CK.createRevisionSafeStorage({
    appId: 'id-pesangon',
    legacyKey: 'id-pesangon.state.v1',
    v2Key: 'id-pesangon.state.v2',
    targetSchemaVersion: 2,
    defaultState: { ...calc.DEFAULT_STATE },
    validateV2: calc.isValidStateV2,
    transformV1ToV2: calc.transformV1ToV2,
    projectV2ToV1: calc.projectV2ToV1,
    adapter
  });

  // 1. Upgrade v1 -> v2 (rolls over 6y12m -> 7y0m losslessly)
  const tabA = makeStore();
  const loaded = tabA.load();
  assert.equal(loaded.status, 'migrated-v1-to-v2');
  assert.equal(loaded.state.tenureYears, '7');
  assert.equal(loaded.state.tenureMonths, '0');
  assert.equal(loaded.state.monthlyWage, '12000000');
  assert.equal(loaded.state.uphWorkdays, '25');

  // 2. Tab B edits concurrently -> Tab A stale save MUST detect conflict (R245)
  const tabB = makeStore();
  tabB.load();
  const saveB = tabB.save({ ...loaded.state, monthlyWage: '20000000' });
  assert.equal(saveB.saved, true);
  const saveA = tabA.save({ ...loaded.state, monthlyWage: '5000000' });
  assert.equal(saveA.conflict, true);
  assert.equal(JSON.parse(adapter.get('id-pesangon.state.v2')).monthlyWage, '20000000');

  // 3. Rollback drill: v1 mirror carries 20M -> simulate v1 edit -> remove v2 -> re-upgrade preserves edit!
  const v1Mirrored = JSON.parse(adapter.get('id-pesangon.state.v1'));
  assert.equal(v1Mirrored.monthlyWage, 20000000);
  adapter.set('id-pesangon.state.v1', JSON.stringify({ ...v1Mirrored, otherUph: 750000 }));
  adapter.remove('id-pesangon.state.v2');
  const reupgraded = makeStore().load();
  assert.equal(reupgraded.status, 'migrated-v1-to-v2');
  assert.equal(reupgraded.state.monthlyWage, '20000000');
  assert.equal(reupgraded.state.otherUph, '750000');

  // 4. Corrupt v2 MUST be preserved untouched (never overwritten by v1)
  const corruptAdapter = createMemoryAdapter({
    'id-pesangon.state.v1': JSON.stringify(legacyV1),
    'id-pesangon.state.v2': '{corrupt'
  });
  const corruptStore = CK.createRevisionSafeStorage({
    appId: 'id-pesangon',
    legacyKey: 'id-pesangon.state.v1',
    v2Key: 'id-pesangon.state.v2',
    targetSchemaVersion: 2,
    defaultState: { ...calc.DEFAULT_STATE },
    validateV2: calc.isValidStateV2,
    transformV1ToV2: calc.transformV1ToV2,
    projectV2ToV1: calc.projectV2ToV1,
    adapter: corruptAdapter
  });
  const corruptLoaded = corruptStore.load();
  assert.equal(corruptLoaded.status, 'corrupt-v2-preserved');
  assert.equal(corruptAdapter.get('id-pesangon.state.v2'), '{corrupt');
});

test('LAW_META window and cross-year reviewDue yellow banner behavior', () => {
  const pre = calc.checkReviewDue(new Date('2021-02-01T00:00:00Z'));
  assert.equal(pre.status, 'notApplicable');

  const active = calc.checkReviewDue(new Date('2026-12-30T12:00:00Z'));
  assert.equal(active.status, 'ok');
  assert.equal(active.reviewDue, false);

  const due = calc.checkReviewDue(new Date('2027-01-01T05:00:00+08:00'));
  assert.equal(due.status, 'historicalReference');
  assert.equal(due.reviewDue, true);
  assert.equal(due.evaluationDate, '2026-12-31');

  const resDue = calc.evaluate(calc.DEFAULT_STATE, { now: new Date('2027-01-01T05:00:00+08:00') });
  assert.equal(resDue.ok, true);
  assert.equal(resDue.reviewDue, true);
  assert.equal(resDue.netTotal, 80671428);
});
