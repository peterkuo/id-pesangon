'use strict';

// Indonesia Labor Law Severance Calculator Engine
// Based on PP 35/2021 (Pasal 40 & Pasal 41-57) and PP 68/2009 (Final PPh 21 on Severance).
// All monetary values are in IDR (Indonesian Rupiah).

const REASON_MULTIPLIERS = [0.5, 0.75, 1, 1.75, 2];

const PPH21_BRACKETS = [
  { min: 0, max: 50000000, rate: 0 },
  { min: 50000000, max: 100000000, rate: 0.05 },
  { min: 100000000, max: 500000000, rate: 0.15 },
  { min: 500000000, max: Infinity, rate: 0.25 }
];

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const monthlyWage = Math.round(clampNumber(input.monthlyWage, 0, 1000000000, 8000000));
  const totalMonths = Math.min(600, Math.round(clampNumber(input.tenureYears, 0, 50, 6)) * 12
    + Math.round(clampNumber(input.tenureMonths, 0, 600, 0)));
  const tenureYears = Math.floor(totalMonths / 12);
  const tenureMonths = totalMonths % 12;
  const rawMult = Number(input.multiplier);
  const multiplier = REASON_MULTIPLIERS.includes(rawMult) ? rawMult : 1;
  const leaveDays = Math.round(clampNumber(input.leaveDays, 0, 60, 6));
  const uphWorkdays = Number(input.uphWorkdays) === 25 ? 25 : 21;
  const otherUph = Math.round(clampNumber(input.otherUph, 0, 1000000000, 0));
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

// PP 35/2021 Pasal 40 ayat (2): Uang Pesangon (UP) base months (1 to 9 months).
function getUpBaseMonths(tenureYears, tenureMonths = 0) {
  const totalMonths = Math.max(0, Math.round(tenureYears) * 12 + Math.round(tenureMonths));
  const completedYears = Math.floor(totalMonths / 12);
  if (completedYears < 1) return 1;
  if (completedYears >= 8) return 9;
  return completedYears + 1;
}

// PP 35/2021 Pasal 40 ayat (3): Uang Penghargaan Masa Kerja (UPMK) base months (0, or 2 to 10 months).
function getUpmkBaseMonths(tenureYears, tenureMonths = 0) {
  const totalMonths = Math.max(0, Math.round(tenureYears) * 12 + Math.round(tenureMonths));
  const completedYears = Math.floor(totalMonths / 12);
  if (completedYears < 3) return 0;
  if (completedYears < 6) return 2;
  if (completedYears < 9) return 3;
  if (completedYears < 12) return 4;
  if (completedYears < 15) return 5;
  if (completedYears < 18) return 6;
  if (completedYears < 21) return 7;
  if (completedYears < 24) return 8;
  return 10;
}

// PP 68/2009: Progressive Final PPh 21 for lump-sum severance (paid within 2 calendar years, no PTKP).
function computeFinalPPh21(grossAmount) {
  const gross = Math.max(0, Math.round(Number(grossAmount) || 0));
  let totalTax = 0;
  const brackets = PPH21_BRACKETS.map(b => {
    const cap = b.max === Infinity ? Infinity : b.max - b.min;
    const taxable = Math.max(0, Math.min(gross - b.min, cap));
    const tax = Math.round(taxable * b.rate);
    totalTax += tax;
    return {
      min: b.min,
      max: b.max,
      rate: b.rate,
      taxable,
      tax
    };
  });
  const effectiveRate = gross > 0 ? totalTax / gross : 0;
  return {
    gross,
    totalTax,
    effectiveRate,
    brackets
  };
}

function computeSeverance(input = {}) {
  const cfg = normalizeConfig(input);
  const upBaseMonths = getUpBaseMonths(cfg.tenureYears, cfg.tenureMonths);
  const upmkBaseMonths = getUpmkBaseMonths(cfg.tenureYears, cfg.tenureMonths);
  const upEffectiveMonths = upBaseMonths * cfg.multiplier;

  const uangPesangon = Math.round(cfg.monthlyWage * upEffectiveMonths);
  const upmk = Math.round(cfg.monthlyWage * upmkBaseMonths);
  const leaveComp = Math.round(cfg.monthlyWage * (cfg.leaveDays / cfg.uphWorkdays));
  const uph = leaveComp + cfg.otherUph;

  const grossTotal = uangPesangon + upmk + uph;
  const pph21 = computeFinalPPh21(grossTotal);
  const netTotal = Math.max(0, grossTotal - pph21.totalTax);

  return {
    config: cfg,
    upBaseMonths,
    upmkBaseMonths,
    upEffectiveMonths,
    uangPesangon,
    upmk,
    leaveComp,
    uph,
    grossTotal,
    pph21,
    netTotal
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    REASON_MULTIPLIERS,
    PPH21_BRACKETS,
    normalizeConfig,
    getUpBaseMonths,
    getUpmkBaseMonths,
    computeFinalPPh21,
    computeSeverance
  };
}
