'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "br-ferias-calc",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BR",
    "jurisdiction": "Brazil (CLT Arts. 129-145, CF/88 Art. 7 XVII, Portaria MPS/MF 13/2026, Lei 15.270/2025)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Presidência da República (CLT) · Receita Federal do Brasil · Ministério da Previdência Social",
    "officialUrl": "https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm",
    "checkedAt": "2027-01-01",
    "timeZone": "America/Sao_Paulo",
    "sources": [
      "Decreto-Lei nº 5.452/1943 (CLT Arts. 129-145 — Férias, Fracionamento Art. 134 §1º, Terço Constitucional e Abono Pecuniário Art. 143).",
      "Portaria Interministerial MPS/MF nº 13/2026 — Tabela Progressiva INSS 2026 (salário mínimo R$ 1.621,00; teto R$ 8.475,55).",
      "Lei nº 15.270/2025 & Receita Federal — IRRF 2026 (isenção até R$ 5.000,00, redução linear até R$ 7.350,00, desconto simplificado R$ 607,20, dependente R$ 189,59) e ADI RFB nº 28/2009 (isenção do abono pecuniário)."
    ],
    "exclusions": [
      "Excludes variable pay averages (overtime, night shift, commissions), alimony deductions, and collective bargaining overrides.",
      "Does not compute employer FGTS (8%) or 2nd installment 13th salary tax adjustments."
    ],
    "assumptions": [
      "All BRL amounts are computed in exact integer centavos with HALF_UP rounding.",
      "INSS and IRRF apply separately to taxable vacation gross (base + 1/3) per STF Tema 985; abono pecuniário + 1/3 and 50% 13th advance are exempt at vacation payout."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "br-ferias-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "br2026"
    }
  ],
  "format": {
    "currency": "BRL",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossMonthlySalaryBrl",
      "type": "money",
      "min": "1",
      "max": "100000000",
      "default": "3000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "vacationDaysTaken",
      "type": "integer",
      "min": "5",
      "max": "30",
      "default": "30",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "sell10DaysAbono",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "dependents",
      "type": "integer",
      "min": "0",
      "max": "15",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "advance13thSalary",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "br2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "three": "3",
      "ten": "10",
      "thirty": "30",
      "inssCeiling": "847555",
      "irrfDepDeduction": "18959",
      "irrfSimplifiedDiscount": "60720",
      "redutorExemptLimit": "500000",
      "redutorPhaseoutLimit": "735000",
      "redutorMaxExempt": "31289",
      "redutorIntercept": "97862",
      "redutorSlopeNum": "133145",
      "redutorSlopeDen": "1000000",
      "boolValidTable": {
        "false": "1",
        "true": "1"
      },
      "boolCodeTable": {
        "false": "0",
        "true": "1"
      },
      "inss2026Tiers": [
        {
          "upTo": "162100",
          "rateNum": "750"
        },
        {
          "upTo": "290284",
          "rateNum": "900"
        },
        {
          "upTo": "435427",
          "rateNum": "1200"
        },
        {
          "upTo": "847555",
          "rateNum": "1400"
        }
      ],
      "irrf2026Tiers": [
        {
          "upTo": "242880",
          "rateNum": "0",
          "fixedMinor": "0"
        },
        {
          "upTo": "282665",
          "rateNum": "750",
          "fixedMinor": "-18216"
        },
        {
          "upTo": "375105",
          "rateNum": "1500",
          "fixedMinor": "-39416"
        },
        {
          "upTo": "466468",
          "rateNum": "2250",
          "fixedMinor": "-67549"
        },
        {
          "upTo": null,
          "rateNum": "2750",
          "fixedMinor": "-90873"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "guardSalary",
      "op": "round.clamp",
      "args": [
        "$in.grossMonthlySalaryBrl"
      ],
      "hardMin": "1",
      "hardMax": "100000000",
      "errorField": "grossMonthlySalaryBrl"
    },
    {
      "id": "guardVacDays",
      "op": "round.clamp",
      "args": [
        "$in.vacationDaysTaken"
      ],
      "hardMin": "5",
      "hardMax": "30",
      "errorField": "vacationDaysTaken"
    },
    {
      "id": "sellValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.boolValidTable",
        "$in.sell10DaysAbono"
      ]
    },
    {
      "id": "guardSellAbono",
      "op": "round.clamp",
      "args": [
        "$n.sellValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "sell10DaysAbono"
    },
    {
      "id": "guardDependents",
      "op": "round.clamp",
      "args": [
        "$in.dependents"
      ],
      "hardMin": "0",
      "hardMax": "15",
      "errorField": "dependents"
    },
    {
      "id": "adv13ValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.boolValidTable",
        "$in.advance13thSalary"
      ]
    },
    {
      "id": "guardAdv13",
      "op": "round.clamp",
      "args": [
        "$n.adv13ValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "advance13thSalary"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "sellCode",
      "op": "lookup.exact",
      "args": [
        "$p.boolCodeTable",
        "$in.sell10DaysAbono"
      ],
      "requires": [
        "$n.guardSellAbono"
      ]
    },
    {
      "id": "hasAbono",
      "op": "logic.eq",
      "args": [
        "$n.sellCode",
        "$p.one"
      ]
    },
    {
      "id": "tenVal",
      "op": "math.add",
      "args": [
        "$p.ten",
        "$p.zero"
      ]
    },
    {
      "id": "abonoDays",
      "op": "logic.if",
      "args": [
        "$n.hasAbono",
        "$n.tenVal",
        "$n.zeroVal"
      ]
    },
    {
      "id": "totalDaysRaw",
      "op": "math.add",
      "args": [
        "$in.vacationDaysTaken",
        "$n.abonoDays"
      ],
      "requires": [
        "$n.guardVacDays"
      ]
    },
    {
      "id": "guardTotalDays",
      "op": "round.clamp",
      "args": [
        "$n.totalDaysRaw"
      ],
      "hardMin": "5",
      "hardMax": "30",
      "errorField": "vacationDaysTaken"
    },
    {
      "id": "adv13Code",
      "op": "lookup.exact",
      "args": [
        "$p.boolCodeTable",
        "$in.advance13thSalary"
      ],
      "requires": [
        "$n.guardAdv13"
      ]
    },
    {
      "id": "hasAdv13",
      "op": "logic.eq",
      "args": [
        "$n.adv13Code",
        "$p.one"
      ]
    },
    {
      "id": "vacBase",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$in.vacationDaysTaken",
        "$p.thirty"
      ],
      "requires": [
        "$n.guardSalary",
        "$n.guardTotalDays"
      ]
    },
    {
      "id": "oneThird",
      "op": "math.mulDivRound",
      "args": [
        "$n.vacBase",
        "$p.one",
        "$p.three"
      ]
    },
    {
      "id": "taxableGross",
      "op": "math.add",
      "args": [
        "$n.vacBase",
        "$n.oneThird"
      ]
    },
    {
      "id": "abonoBaseRaw",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$p.ten",
        "$p.thirty"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "abonoBase",
      "op": "logic.if",
      "args": [
        "$n.hasAbono",
        "$n.abonoBaseRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "abonoOneThird",
      "op": "math.mulDivRound",
      "args": [
        "$n.abonoBase",
        "$p.one",
        "$p.three"
      ]
    },
    {
      "id": "abonoTotal",
      "op": "math.add",
      "args": [
        "$n.abonoBase",
        "$n.abonoOneThird"
      ]
    },
    {
      "id": "advance13Raw",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$p.one",
        "$p.two"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "advance13Brl",
      "op": "logic.if",
      "args": [
        "$n.hasAdv13",
        "$n.advance13Raw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "inssBase",
      "op": "math.min",
      "args": [
        "$n.taxableGross",
        "$p.inssCeiling"
      ]
    },
    {
      "id": "inssBrl",
      "op": "tier.progressive",
      "args": [
        "$n.inssBase",
        "$p.inss2026Tiers"
      ],
      "rateDenominator": "10000",
      "roundAt": "total"
    },
    {
      "id": "depDeduction",
      "op": "math.mul",
      "args": [
        "$in.dependents",
        "$p.irrfDepDeduction"
      ],
      "requires": [
        "$n.guardDependents"
      ]
    },
    {
      "id": "legalDeduction",
      "op": "math.add",
      "args": [
        "$n.inssBrl",
        "$n.depDeduction"
      ]
    },
    {
      "id": "usedSimplified",
      "op": "logic.gt",
      "args": [
        "$p.irrfSimplifiedDiscount",
        "$n.legalDeduction"
      ]
    },
    {
      "id": "irrfDeduction",
      "op": "math.max",
      "args": [
        "$n.legalDeduction",
        "$p.irrfSimplifiedDiscount"
      ]
    },
    {
      "id": "irrfBaseRaw",
      "op": "math.sub",
      "args": [
        "$n.taxableGross",
        "$n.irrfDeduction"
      ]
    },
    {
      "id": "irrfBase",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.irrfBaseRaw"
      ]
    },
    {
      "id": "rawIrrfPre",
      "op": "tier.whole",
      "args": [
        "$n.irrfBase",
        "$p.irrf2026Tiers"
      ],
      "rateDenominator": "10000"
    },
    {
      "id": "rawIrrf",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rawIrrfPre"
      ]
    },
    {
      "id": "isUnder5000",
      "op": "logic.lte",
      "args": [
        "$n.taxableGross",
        "$p.redutorExemptLimit"
      ]
    },
    {
      "id": "isUnder7350",
      "op": "logic.lte",
      "args": [
        "$n.taxableGross",
        "$p.redutorPhaseoutLimit"
      ]
    },
    {
      "id": "linearSlope",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableGross",
        "$p.redutorSlopeNum",
        "$p.redutorSlopeDen"
      ]
    },
    {
      "id": "linearCapRaw",
      "op": "math.sub",
      "args": [
        "$p.redutorIntercept",
        "$n.linearSlope"
      ]
    },
    {
      "id": "linearCap",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.linearCapRaw"
      ]
    },
    {
      "id": "redutorMidOrZero",
      "op": "logic.if",
      "args": [
        "$n.isUnder7350",
        "$n.linearCap",
        "$n.zeroVal"
      ]
    },
    {
      "id": "redutorCap",
      "op": "logic.if",
      "args": [
        "$n.isUnder5000",
        "$p.redutorMaxExempt",
        "$n.redutorMidOrZero"
      ]
    },
    {
      "id": "irrfRedutorBrl",
      "op": "math.min",
      "args": [
        "$n.rawIrrf",
        "$n.redutorCap"
      ]
    },
    {
      "id": "irrfNetRaw",
      "op": "math.sub",
      "args": [
        "$n.rawIrrf",
        "$n.irrfRedutorBrl"
      ]
    },
    {
      "id": "irrfBrl",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.irrfNetRaw"
      ]
    },
    {
      "id": "grossVacAndAbono",
      "op": "math.add",
      "args": [
        "$n.taxableGross",
        "$n.abonoTotal"
      ]
    },
    {
      "id": "totalGrossBrl",
      "op": "math.add",
      "args": [
        "$n.grossVacAndAbono",
        "$n.advance13Brl"
      ]
    },
    {
      "id": "totalDeductionsBrl",
      "op": "math.add",
      "args": [
        "$n.inssBrl",
        "$n.irrfBrl"
      ]
    },
    {
      "id": "netPayoutBrl",
      "op": "math.sub",
      "args": [
        "$n.totalGrossBrl",
        "$n.totalDeductionsBrl"
      ]
    }
  ],
  "outputs": [
    {
      "id": "abonoDays",
      "ref": "$n.abonoDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "vacBase",
      "ref": "$n.vacBase",
      "type": "money",
      "primary": false
    },
    {
      "id": "oneThird",
      "ref": "$n.oneThird",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxableGross",
      "ref": "$n.taxableGross",
      "type": "money",
      "primary": false
    },
    {
      "id": "abonoBase",
      "ref": "$n.abonoBase",
      "type": "money",
      "primary": false
    },
    {
      "id": "abonoOneThird",
      "ref": "$n.abonoOneThird",
      "type": "money",
      "primary": false
    },
    {
      "id": "abonoTotal",
      "ref": "$n.abonoTotal",
      "type": "money",
      "primary": false
    },
    {
      "id": "advance13Brl",
      "ref": "$n.advance13Brl",
      "type": "money",
      "primary": false
    },
    {
      "id": "inssBrl",
      "ref": "$n.inssBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "usedSimplified",
      "ref": "$n.usedSimplified",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "irrfBase",
      "ref": "$n.irrfBase",
      "type": "money",
      "primary": false
    },
    {
      "id": "irrfRedutorBrl",
      "ref": "$n.irrfRedutorBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "irrfBrl",
      "ref": "$n.irrfBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalGrossBrl",
      "ref": "$n.totalGrossBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDeductionsBrl",
      "ref": "$n.totalDeductionsBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "netPayoutBrl",
      "ref": "$n.netPayoutBrl",
      "type": "money",
      "primary": true
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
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
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
