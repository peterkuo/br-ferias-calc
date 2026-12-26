# BR Férias & Abono Calc

An offline-first Brazilian CLT vacation (*Férias*) and *Abono Pecuniário* (selling 10 vacation days) net payout simulator for phones, tablets, and desktops.

> **Region Notice (BR Only):** Tailored strictly for Brazilian CLT labor and payroll rules (`data-region="BR"`). Estimates are computed locally on your device for reference only and do not constitute official legal, tax, or accounting advice.

## Features

- **CLT Férias (30 or 20 days)**: Simulates full 30-day statutory vacation or 20-day reduced entitlement (CLT Art. 130) plus the constitutional **1/3 bonus** (CF/88 Art. 7º XVII).
- **Tax-Exempt Abono Pecuniário**: Compares taking full rest vs. selling 1/3 of vacation days (10 days on a 30-day entitlement, or 6 days on a 20-day entitlement under CLT Art. 143–144 and RFB ADI 28/2009), showing exact **INSS + IRRF tax savings** on the vacation receipt plus the regular salary earned on worked days.
- **2026 & 2025 Official Tax Tables**: Switch between **2026** (INSS Portaria MPS/MF nº 13/2026, ceiling R$ 8,475.55; IRRF Lei nº 15.270/2025 full exemption up to R$ 5,000 and linear transition up to R$ 7,350) and **2025** (INSS Portaria nº 6/2025, ceiling R$ 8,157.41), with automatic selection between legal deductions (`INSS + R$ 189.59/dependent`) and the `R$ 607.20` simplified monthly discount.
- **Optional 50% 13th Salary Advance**: Toggle advancing half of the 13º salário with the vacation receipt.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/br-ferias-calc/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a zero-CDN standalone `offline.html`.

Automatic language detection supports Portuguese (`pt`) and English (`en`), falling back to English for other primary languages. Preferences and inputs are saved locally in `localStorage` only.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
