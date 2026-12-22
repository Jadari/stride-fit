# Stride — daily fitness

A dependency-free, responsive progressive web app. Nutrition diary, saved meals and recipes, searchable food/barcode lookup, training sets, weight/waist/sleep/steps/water, habits, meal planning, progress charts, private photos and backup/restore.

## Install on your phone via GitHub Pages

1. Extract this ZIP and create a GitHub repository (e.g. `stride-fit`). Upload the **contents of the stride-fit folder**, so `index.html`, `app.js`, `sw.js`, `manifest.webmanifest`, and `assets/` are in the repository root. Do not upload any personal starter or backup JSON, photos, or exported data.
2. In the repository, open **Settings → Pages**. Under Build and deployment, choose **Deploy from a branch**, `main`, and `/ (root)`. Save. GitHub will publish an HTTPS link. [Official instructions](https://docs.github.com/en/pages/quickstart). GitHub Free normally requires a public repository for Pages; check current GitHub plan settings.
3. Open that link in your phone browser. Android/Chrome: browser menu → Install app (or Add to Home screen). iPhone/Safari: Share → Add to Home Screen. Launch from the icon. The first load must be online; the core interface then works offline.
4. In **Settings**, enter your profile and optional daily targets. If you have a separate private Stride starter file, choose Settings → Import backup, select that file, and confirm. The starter changes your profile only, not existing daily logs.
5. Edit the protein overnight oats in Food → Saved recipes. It uses approximate label values and excludes the optional berries initially. Toggle berries back on when available and update milk, yoghurt and exact supplement values using their labels.
6. On a new device, open the **same GitHub Pages link** and import a private exported backup if you want the same history. There is no automatic sync.

## Privacy and limitations

- All logs and compressed progress photos are stored in IndexedDB on the current browser origin. No server, tracking, analytics, user account or ads. This is not an encrypted vault; someone with access to the device/browser may be able to see the data. Browser storage can be cleared or evicted. Other pages on the same web origin may have access to origin-level storage; for sensitive logs use a dedicated trusted origin and do not host unknown scripts on it. Export a backup periodically and keep it secure.
- A manually triggered lookup sends the typed public product name/barcode to Open Food Facts, not your weight or other profile details. The service is community-maintained; confirm nutrition and portions on the product label. Missing nutrients are flagged. Food search needs internet, and the service can rate-limit requests. Native camera detection requires a compatible browser and camera permission; type the barcode on unsupported devices. Photos are never sent to the database.
- Manual entries for steps, weight and sleep; no automatic smartwatch connection. Calorie, macro, water and sleep targets are optional and user-editable. The optional maintenance estimate uses Mifflin-St Jeor for adults and a rough activity multiplier; no automatic calorie restriction or medical advice is provided. Discuss personal needs with a clinician.
- An exported JSON backup contains sensitive data, including photos. Never commit it to a public repository. Importing a full backup replaces local data after confirmation. A starter profile file does not replace daily logs. Import/export does not provide continuous cross-device syncing.
- If two windows share the same browser storage and one saves a newer diary, the other will refuse to overwrite it and offer a reload. Note any unsaved details before reloading. Close and reopen old app windows after each update.
- Service worker caches static app files only. If you change the files, update CACHE in `sw.js` when releasing a new version.

## Development

No npm installation or build is required. For a local preview on a computer with Python:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080 in Chrome. Offline service workers require HTTPS or localhost.
`npm test` runs the Node core tests. Optional browser smoke test (Python Playwright and a working Chromium installed): `python tests/browser_smoke.py`. This test mocks a food database response; real-world product availability and device camera support vary.

Food lookup source: [Open Food Facts](https://world.openfoodfacts.org/) / [API docs](https://openfoodfacts.github.io/openfoodfacts-server/api/). Nutrition estimates are informational and should be verified on the actual label.
