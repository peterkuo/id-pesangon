'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "id-pesangon",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ID",
    "jurisdiction": "ID-National",
    "taxYear": 2026,
    "effectiveFrom": "2021-02-02",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Kemnaker RI · PP 35/2021 & PP 68/2009",
    "officialUrl": "https://peraturan.bpk.go.id/Details/161904/pp-no-35-tahun-2021",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Jakarta",
    "sources": [
      "Peraturan Pemerintah (PP) No. 35 Tahun 2021 Pasal 40(2)-(4) & Pasal 41-57 (UP 1-9m, UPMK 2-10m, UPH, PHK reason multipliers 0.5x-2x)",
      "Peraturan Pemerintah (PP) No. 68 Tahun 2009 Pasal 4 (Progressive Final PPh 21 on lump-sum severance paid within 2 calendar years, no PTKP)"
    ],
    "exclusions": [
      "PKWT fixed-term contract compensation and company-specific Uang Pisah are excluded",
      "Instalment payouts spanning more than 2 calendar years follow ordinary progressive PPh 21 instead of PP 68/2009 Final rates"
    ],
    "assumptions": [
      "Permanent employee (PKWTT) under standard PP 35/2021 wage base (basic salary + fixed allowances); integer IDR rounded HALF_UP per component and bracket"
    ]
  },
  "ruleSets": [
    {
      "id": "id-pp35-2021-pp68-2009",
      "from": "2021-02-02",
      "toExclusive": "2027-01-01",
      "paramsRef": "id2026"
    }
  ],
  "format": {
    "currency": "IDR",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyWage",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "8000000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "tenureYears",
      "type": "integer",
      "min": "0",
      "max": "50",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "tenureMonths",
      "type": "integer",
      "min": "0",
      "max": "600",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "multiplier",
      "type": "enum",
      "options": [
        "0.5",
        "0.75",
        "1",
        "1.75",
        "2"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "leaveDays",
      "type": "integer",
      "min": "0",
      "max": "60",
      "default": "6",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "uphWorkdays",
      "type": "enum",
      "options": [
        "21",
        "25"
      ],
      "default": "21",
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherUph",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-8m-6y",
      "kind": "synthetic",
      "values": {
        "monthlyWage": "8000000",
        "tenureYears": "6",
        "tenureMonths": "0",
        "multiplier": "1",
        "leaveDays": "6",
        "uphWorkdays": "21",
        "otherUph": "0"
      }
    },
    {
      "id": "retirement-10m-24y",
      "kind": "synthetic",
      "values": {
        "monthlyWage": "10000000",
        "tenureYears": "24",
        "tenureMonths": "0",
        "multiplier": "1.75",
        "leaveDays": "0",
        "uphWorkdays": "21",
        "otherUph": "0"
      }
    }
  ],
  "params": {
    "id2026": {
      "maxWageIdr": "1000000000",
      "maxYears": "50",
      "maxTotalMonths": "600",
      "maxLeaveDays": "60",
      "maxOtherUphIdr": "1000000000",
      "upSchedule": [
        {
          "min": "0",
          "max": "0",
          "months": "1"
        },
        {
          "min": "1",
          "max": "1",
          "months": "2"
        },
        {
          "min": "2",
          "max": "2",
          "months": "3"
        },
        {
          "min": "3",
          "max": "3",
          "months": "4"
        },
        {
          "min": "4",
          "max": "4",
          "months": "5"
        },
        {
          "min": "5",
          "max": "5",
          "months": "6"
        },
        {
          "min": "6",
          "max": "6",
          "months": "7"
        },
        {
          "min": "7",
          "max": "7",
          "months": "8"
        },
        {
          "min": "8",
          "max": null,
          "months": "9"
        }
      ],
      "upmkSchedule": [
        {
          "min": "0",
          "max": "2",
          "months": "0"
        },
        {
          "min": "3",
          "max": "5",
          "months": "2"
        },
        {
          "min": "6",
          "max": "8",
          "months": "3"
        },
        {
          "min": "9",
          "max": "11",
          "months": "4"
        },
        {
          "min": "12",
          "max": "14",
          "months": "5"
        },
        {
          "min": "15",
          "max": "17",
          "months": "6"
        },
        {
          "min": "18",
          "max": "20",
          "months": "7"
        },
        {
          "min": "21",
          "max": "23",
          "months": "8"
        },
        {
          "min": "24",
          "max": null,
          "months": "10"
        }
      ],
      "multiplierPctTable": {
        "1": {
          "pct": "100"
        },
        "2": {
          "pct": "200"
        },
        "0.5": {
          "pct": "50"
        },
        "0.75": {
          "pct": "75"
        },
        "1.75": {
          "pct": "175"
        }
      },
      "uphWorkdaysTable": {
        "21": {
          "days": "21"
        },
        "25": {
          "days": "25"
        }
      },
      "pph21Tiers": [
        {
          "upTo": "50000000",
          "rateNum": "0"
        },
        {
          "upTo": "100000000",
          "rateNum": "5"
        },
        {
          "upTo": "500000000",
          "rateNum": "15"
        },
        {
          "upTo": null,
          "rateNum": "25"
        }
      ],
      "tier0Upper": "50000000",
      "tier1Span": "50000000",
      "tier1Lower": "50000000",
      "tier2Span": "400000000",
      "tier2Lower": "100000000",
      "tier3Lower": "500000000",
      "rate1Pct": "5",
      "rate2Pct": "15",
      "rate3Pct": "25"
    }
  },
  "nodes": [
    {
      "id": "checkedWage",
      "op": "round.clamp",
      "args": [
        "$in.monthlyWage"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWageIdr",
      "errorField": "monthlyWage"
    },
    {
      "id": "checkedYears",
      "op": "round.clamp",
      "args": [
        "$in.tenureYears"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxYears",
      "errorField": "tenureYears"
    },
    {
      "id": "checkedMonths",
      "op": "round.clamp",
      "args": [
        "$in.tenureMonths"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxTotalMonths",
      "errorField": "tenureMonths"
    },
    {
      "id": "yearsAsMonths",
      "op": "math.mul",
      "args": [
        "$n.checkedYears",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "rawTotalMonths",
      "op": "math.add",
      "args": [
        "$n.yearsAsMonths",
        "$n.checkedMonths"
      ]
    },
    {
      "id": "tenureCapped",
      "op": "logic.gt",
      "args": [
        "$n.rawTotalMonths",
        "$p.maxTotalMonths"
      ]
    },
    {
      "id": "totalMonths",
      "op": "math.min",
      "args": [
        "$n.rawTotalMonths",
        "$p.maxTotalMonths"
      ]
    },
    {
      "id": "normalizedYears",
      "op": "math.divRound",
      "args": [
        "$n.totalMonths",
        {
          "int": "12"
        }
      ],
      "rounding": "TRUNC"
    },
    {
      "id": "normalizedYearMonths",
      "op": "math.mul",
      "args": [
        "$n.normalizedYears",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "normalizedMonths",
      "op": "math.sub",
      "args": [
        "$n.totalMonths",
        "$n.normalizedYearMonths"
      ]
    },
    {
      "id": "upBaseMonthsRaw",
      "op": "lookup.range",
      "args": [
        "$p.upSchedule",
        "$n.normalizedYears"
      ],
      "field": "months"
    },
    {
      "id": "upBaseMonths",
      "op": "math.add",
      "args": [
        "$n.upBaseMonthsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "upmkBaseMonthsRaw",
      "op": "lookup.range",
      "args": [
        "$p.upmkSchedule",
        "$n.normalizedYears"
      ],
      "field": "months"
    },
    {
      "id": "upmkBaseMonths",
      "op": "math.add",
      "args": [
        "$n.upmkBaseMonthsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "multPct",
      "op": "lookup.exact",
      "args": [
        "$p.multiplierPctTable",
        "$in.multiplier"
      ],
      "field": "pct",
      "errorField": "multiplier"
    },
    {
      "id": "upMonthsPct",
      "op": "math.mul",
      "args": [
        "$n.upBaseMonths",
        "$n.multPct"
      ]
    },
    {
      "id": "uangPesangon",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedWage",
        "$n.upMonthsPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "upmk",
      "op": "math.mul",
      "args": [
        "$n.checkedWage",
        "$n.upmkBaseMonths"
      ]
    },
    {
      "id": "checkedLeaveDays",
      "op": "round.clamp",
      "args": [
        "$in.leaveDays"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxLeaveDays",
      "errorField": "leaveDays"
    },
    {
      "id": "uphWorkdaysNum",
      "op": "lookup.exact",
      "args": [
        "$p.uphWorkdaysTable",
        "$in.uphWorkdays"
      ],
      "field": "days",
      "errorField": "uphWorkdays"
    },
    {
      "id": "leaveComp",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedWage",
        "$n.checkedLeaveDays",
        "$n.uphWorkdaysNum"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "checkedOtherUph",
      "op": "round.clamp",
      "args": [
        "$in.otherUph"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxOtherUphIdr",
      "errorField": "otherUph"
    },
    {
      "id": "uph",
      "op": "math.add",
      "args": [
        "$n.leaveComp",
        "$n.checkedOtherUph"
      ]
    },
    {
      "id": "upPlusUpmk",
      "op": "math.add",
      "args": [
        "$n.uangPesangon",
        "$n.upmk"
      ]
    },
    {
      "id": "grossTotal",
      "op": "math.add",
      "args": [
        "$n.upPlusUpmk",
        "$n.uph"
      ]
    },
    {
      "id": "pph21TotalTax",
      "op": "tier.progressive",
      "args": [
        "$n.grossTotal",
        "$p.pph21Tiers"
      ],
      "rateDenominator": 100,
      "roundAt": "perTier",
      "rounding": "HALF_UP"
    },
    {
      "id": "tSlice0",
      "op": "math.min",
      "args": [
        "$n.grossTotal",
        "$p.tier0Upper"
      ]
    },
    {
      "id": "tTax0",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "over50mRaw",
      "op": "math.sub",
      "args": [
        "$n.grossTotal",
        "$p.tier1Lower"
      ]
    },
    {
      "id": "over50m",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.over50mRaw"
      ]
    },
    {
      "id": "tSlice1",
      "op": "math.min",
      "args": [
        "$n.over50m",
        "$p.tier1Span"
      ]
    },
    {
      "id": "tTax1",
      "op": "math.mulDivRound",
      "args": [
        "$n.tSlice1",
        "$p.rate1Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "over100mRaw",
      "op": "math.sub",
      "args": [
        "$n.grossTotal",
        "$p.tier2Lower"
      ]
    },
    {
      "id": "over100m",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.over100mRaw"
      ]
    },
    {
      "id": "tSlice2",
      "op": "math.min",
      "args": [
        "$n.over100m",
        "$p.tier2Span"
      ]
    },
    {
      "id": "tTax2",
      "op": "math.mulDivRound",
      "args": [
        "$n.tSlice2",
        "$p.rate2Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "over500mRaw",
      "op": "math.sub",
      "args": [
        "$n.grossTotal",
        "$p.tier3Lower"
      ]
    },
    {
      "id": "tSlice3",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.over500mRaw"
      ]
    },
    {
      "id": "tTax3",
      "op": "math.mulDivRound",
      "args": [
        "$n.tSlice3",
        "$p.rate3Pct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netRaw",
      "op": "math.sub",
      "args": [
        "$n.grossTotal",
        "$n.pph21TotalTax"
      ]
    },
    {
      "id": "netTotal",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.netRaw"
      ]
    }
  ],
  "outputs": [
    {
      "id": "normalizedYears",
      "ref": "$n.normalizedYears",
      "type": "integer",
      "unit": "years"
    },
    {
      "id": "normalizedMonths",
      "ref": "$n.normalizedMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "tenureCapped",
      "ref": "$n.tenureCapped",
      "type": "boolean"
    },
    {
      "id": "upBaseMonths",
      "ref": "$n.upBaseMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "upmkBaseMonths",
      "ref": "$n.upmkBaseMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "upMonthsPct",
      "ref": "$n.upMonthsPct",
      "type": "integer",
      "unit": "pct-months"
    },
    {
      "id": "uangPesangon",
      "ref": "$n.uangPesangon",
      "type": "money"
    },
    {
      "id": "upmk",
      "ref": "$n.upmk",
      "type": "money"
    },
    {
      "id": "leaveComp",
      "ref": "$n.leaveComp",
      "type": "money"
    },
    {
      "id": "uph",
      "ref": "$n.uph",
      "type": "money"
    },
    {
      "id": "grossTotal",
      "ref": "$n.grossTotal",
      "type": "money"
    },
    {
      "id": "pph21TotalTax",
      "ref": "$n.pph21TotalTax",
      "type": "money"
    },
    {
      "id": "tSlice0",
      "ref": "$n.tSlice0",
      "type": "money"
    },
    {
      "id": "tTax0",
      "ref": "$n.tTax0",
      "type": "money"
    },
    {
      "id": "tSlice1",
      "ref": "$n.tSlice1",
      "type": "money"
    },
    {
      "id": "tTax1",
      "ref": "$n.tTax1",
      "type": "money"
    },
    {
      "id": "tSlice2",
      "ref": "$n.tSlice2",
      "type": "money"
    },
    {
      "id": "tTax2",
      "ref": "$n.tTax2",
      "type": "money"
    },
    {
      "id": "tSlice3",
      "ref": "$n.tSlice3",
      "type": "money"
    },
    {
      "id": "tTax3",
      "ref": "$n.tTax3",
      "type": "money"
    },
    {
      "id": "netTotal",
      "ref": "$n.netTotal",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "netTotal",
          "pph21TotalTax",
          "grossTotal"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ID-PP35-SPOT-1",
      "ID-PP35-SPOT-2",
      "ID-PP35-SPOT-3",
      "ID-PP35-SPOT-4",
      "ID-PP35-SPOT-5",
      "ID-PP35-ROLLOVER-6Y12M",
      "ID-PP35-MULT-075-12Y",
      "ID-PP35-UPH-21D-5D",
      "ID-PP35-UPH-25D-5D",
      "ID-PP68-BRACKET-600M-TOP",
      "ID-PP35-UPMK-23Y11M",
      "ID-PP35-ROUND-HALF-UP",
      "ID-PP35-CAP-50Y-OVERFLOW",
      "ID-PP68-EXACT-50M-ROUNDING-EDGE"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
