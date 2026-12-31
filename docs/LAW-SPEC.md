# LAW-SPEC: Indonesia Severance (Uang Pesangon & UPMK) Calculator (`id-pesangon`)

## 1. Metadata & Effective Window
- **App Slug**: `id-pesangon`
- **Jurisdiction**: Indonesia (ID)
- **Statute / Scheme**: Peraturan Pemerintah (PP) No. 35 Tahun 2021 (Pasal 40–58) — Uang Pesangon (UP, 1–9 months) & Uang Penghargaan Masa Kerja (UPMK, 2–10 months)
- **Active Law Window**: `2021-02-02` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: IDR (Rp); exact integer rupiah.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Kementerian Ketenagakerjaan (JDIH Kemnaker) | PP Nomor 35 Tahun 2021 Pasal 40–58 (Tabel Uang Pesangon & UPMK) | https://jdih.kemnaker.go.id/katalog-1748-Peraturan%20Pemerintah.html |
| S2 | JDIH BPK RI | Peraturan Pemerintah Nomor 35 Tahun 2021 (Faktor Pengali PHK Efisiensi 0,5x, Normal 1x, Pensiun 1,75x) | https://peraturan.bpk.go.id/Details/161904/pp-no-35-tahun-2021 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyWageIdr` | number | `>= 0` | `10000000` | Monthly wage base (basic salary + fixed allowances). |
| `yearsOfService` | number | `>= 0` | `3` | Completed years of continuous service. |
| `upMult` | number | `0..2` | `1.0` | Termination-reason multiplier on UP (e.g., `0.5` efficiency/loss, `1.0` standard, `1.75` retirement, `2.0` death). |
| `upmkMult` | number | `0..1` | `1.0` | Termination-reason multiplier on UPMK (`1.0` standard for qualifying terminations). |

### 3.2 Core Statutory Constants (PP 35/2021 Pasal 40)
1. **Uang Pesangon (UP) Schedule** (S1):
   - `<1y`: `1m`; `1–<2y`: `2m`; `2–<3y`: `3m`; `3–<4y`: `4m`; `4–<5y`: `5m`; `5–<6y`: `6m`; `6–<7y`: `7m`; `7–<8y`: `8m`; `>=8y`: **`9m`**.
2. **Uang Penghargaan Masa Kerja (UPMK) Schedule** (S1):
   - `<3y`: `0m`; `3–<6y`: `2m`; `6–<9y`: `3m`; `9–<12y`: `4m`; `12–<15y`: `5m`; `15–<18y`: `6m`; `18–<21y`: `7m`; `21–<24y`: `8m`; `>=24y`: **`10m`**.

### 3.3 Exact Calculation Algorithm
```text
upMonths = min(9, floor(yearsOfService) + 1)
if yearsOfService >= 24: upmkMonths = 10
elif yearsOfService >= 3: upmkMonths = floor(yearsOfService / 3) + 1
else: upmkMonths = 0
upIdr = round0(monthlyWageIdr * upMonths * upMult)
upmkIdr = round0(monthlyWageIdr * upmkMonths * upmkMult)
totalIdr = upIdr + upmkIdr
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (2.5 yrs @ Rp 10M, 1× -> UP 3m + UPMK 0m = Rp 30,000,000)**: `monthlyWageIdr=10000000, yearsOfService=2.5, upMult=1, upmkMult=1, upMonths=3, upmkMonths=0, upIdr=30000000, upmkIdr=0, totalIdr=30000000` (S1).
2. **Case 2 (3.0 yrs @ Rp 10M, 1× -> UP 4m + UPMK 2m = Rp 60,000,000)**: `monthlyWageIdr=10000000, yearsOfService=3, upMult=1, upmkMult=1, upMonths=4, upmkMonths=2, upIdr=40000000, upmkIdr=20000000, totalIdr=60000000` (S1).
3. **Case 3 (8.0 yrs @ Rp 10M, 1× -> UP 9m + UPMK 3m = Rp 120,000,000)**: `monthlyWageIdr=10000000, yearsOfService=8, upMult=1, upmkMult=1, upMonths=9, upmkMonths=3, upIdr=90000000, upmkIdr=30000000, totalIdr=120000000` (S1).
4. **Case 4 (10 yrs @ Rp 10M, Efficiency 0.5× UP + 1× UPMK -> Rp 85,000,000)**: `monthlyWageIdr=10000000, yearsOfService=10, upMult=0.5, upmkMult=1, upMonths=9, upmkMonths=4, upIdr=45000000, upmkIdr=40000000, totalIdr=85000000` (S2).
5. **Case 5 (24 yrs @ Rp 10M, Retirement 1.75× UP + 1× UPMK -> Rp 257,500,000)**: `monthlyWageIdr=10000000, yearsOfService=24, upMult=1.75, upmkMult=1, upMonths=9, upmkMonths=10, upIdr=157500000, upmkIdr=100000000, totalIdr=257500000` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified PP 35/2021 Art. 40 UP (1–9m) and UPMK (2–10m) tables and PHK multipliers across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b3 | `verified-enacted-in-force` | Independent read-only audit vs `calc.js`: PP 35/2021 UP (1–9m), UPMK (0 & 2–10m), PHK multipliers (0.5x–2x), and PP 68/2009 final PPh 21 brackets all match. | S1, S2 |
