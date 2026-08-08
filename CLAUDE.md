# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Hebrew (RTL), client-side-only web app that generates YouTube "recap" scripts for movies/TV episodes using the Gemini API. There is no backend, no build step, and no package.json — it's plain HTML/CSS/JS served as static files, deployable as-is to Cloudflare Pages.

## Commands

There is no build, lint, or test tooling in this repo. To run locally, serve the directory with any static file server, e.g.:

```bash
npx serve .
# or
python3 -m http.server 8080
```

To sanity-check a JS file after editing (no bundler/linter exists, so this is the only automated check available):

```bash
node --check js/<file>.js
```

## Architecture

**No modules, no bundler.** Every file in `js/` defines one global object (e.g. `Storage`, `GeminiAPI`, `TemplateEngine`, `App`) via a plain `<script defer>` tag and attaches it to `window`. `index.html` loads them in dependency order — `storage.js` → `template-engine.js` → `api-gemini.js` → `export.js` → `ui-settings.js` → `ui-history.js` → `ui-result.js` → `ui-form.js` → `app.js` — and later files call functions on earlier ones directly (e.g. `ui-form.js` calls `Storage.getHistory()` and `GeminiAPI.generate()`). When adding a new module, add its `<script>` tag in the correct position in that chain, not just anywhere.

**Screen navigation is DOM show/hide, not routing.** The four screens (`#screen-main`, `#screen-result`, `#screen-history`, `#screen-settings`) all live in `index.html` at once; `App.navigateTo(name)` toggles the `.active` class. There's no router and no screen-specific JS files beyond the `ui-*.js` split — each `ui-*.js` module owns one screen's DOM wiring and is initialized once from `App.init()`.

**Generation pipeline** (`js/ui-form.js` → `js/template-engine.js` → `js/api-gemini.js`):
1. `TemplateEngine.buildPrompt()` builds the Gemini prompt. The prompt explicitly tells the model *not* to write an intro/CTA — those come from user-editable templates, not the model.
2. `GeminiAPI.generate()` calls `generativelanguage.googleapis.com` directly from the browser using the user's own API key (never sent anywhere else). If web search is enabled, it adds a `google_search` grounding tool; if that call fails with a tool/search-related error, it retries once without the tool, since Gemini model/tool support can change.
3. `TemplateEngine.applyOuterTemplate()` stitches `introTemplate + AI body + ctaTemplate` into the final script. This split is deliberate: it guarantees the channel's fixed intro/outro (subscribe/TikTok CTA) stays consistent regardless of what the model returns.

**Everything persists to `localStorage` only** (`js/storage.js`, keys `recap_settings_v1` / `recap_history_v1`). There is no server-side storage anywhere — settings (including the API key) and generation history live entirely in the user's browser. `Storage.getSettings()` always merges over `DEFAULT_SETTINGS`, so adding a new settings field just means adding it to `DEFAULT_SETTINGS`.

**Batch mode** (CSV/TXT upload in `ui-form.js`) reuses the exact same single-item `callGemini()` path in a loop, not a separate code path — keep it that way when modifying generation logic so single and batch generation can't drift apart.

**ZIP export** (`js/export.js`) depends on JSZip loaded from a CDN `<script>` tag in `index.html` (not vendored, not npm) — `ExportUtil.downloadZip()` no-ops with an alert if `window.JSZip` isn't present.

## Conventions

- All user-facing strings are Hebrew; keep new UI text and error messages in Hebrew for consistency.
- Files are kept small and single-purpose (each `js/*.js` covers one concern). Prefer adding a new small file over growing an existing one significantly.
- The Gemini model ID (`gemini-3.1-flash-lite` by default) is a plain editable text field in Settings, not hardcoded elsewhere — if Google renames/deprecates it, that's a user-facing settings change, not a code change.
