# ID Pesangon & UPMK Calc (`id-pesangon`)

**Live App**: https://peterkuo.github.io/id-pesangon/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable severance calculator for permanent employees (PKWTT) in Indonesia (`ID` region only). Computes **Uang Pesangon (UP)**, **Uang Penghargaan Masa Kerja (UPMK)**, **Uang Penggantian Hak (UPH)**, PP 35/2021 reason multipliers (`0.5× / 0.75× / 1× / 1.75× / 2×`), and progressive **Final PPh 21** tax under PP 68/2009.

> **Disclaimer**: For local estimation reference only — not official legal, tax, or HR advice. Calculations follow Indonesia Government Regulation PP 35/2021 (Pasal 40 & 41–57) and PP 68/2009 (2025–2026).

## Features

- **PP 35/2021 Severance Engine**: Automatic base months for UP (`1–9 months`) and UPMK (`0`, `2–10 months`) from years and months of service.
- **5 Reason Multipliers**: One-tap segmented buttons for `0.5×` (Loss / Bankruptcy / SP3), `0.75×` (Force Majeure non-closure), `1×` (Efficiency / Merger), `1.75×` (Retirement), and `2×` (Prolonged illness >12m / Disability / Death).
- **UPH Leave Proration**: Unused annual leave days prorated at `1/21` (5-day week) or `1/25` (6-day week, configurable in `?` Help) plus other UPH amounts.
- **Final PPh 21 Breakdown (PP 68/2009)**: Progressive brackets (`0%` ≤ Rp 50M, `5%` Rp 50M–100M, `15%` Rp 100M–500M, `25%` > Rp 500M) for lump-sum severance paid within 2 calendar years, visualized with a pure inline SVG stacked bar and bracket table.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Bahasa Indonesia (`id`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`ID`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/id-pesangon/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
