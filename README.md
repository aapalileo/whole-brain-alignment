# Whole-Brain Alignment - Bootleg

The capstone of the suite. One person takes two short parts and sees how their personal
thinking style compares with where their organization actually focuses.

- Part 1 (about you): 5 Likert per quadrant + 12 forced-choice pairs on how you think.
- Part 2 (about your organization): 5 Likert per quadrant + 12 forced-choice pairs on where
  the enterprise focuses.

Results show three charts plus a comparison panel:
1. Your personal Whole-Brain profile (orange).
2. Your organization's Whole-Brain profile (blue).
3. The two overlaid, color-coded, with a legend.
4. A scores-and-rankings table for both, with the alignment and the biggest gap called out.

Everything runs in the browser. Results download as a shareable image, and can optionally be
captured to a Google Sheet (see `google-apps-script.gs`) with the admin dashboard (`admin.html`).

Colors: You = orange (#FB5000), Organization = blue (#3B9EFF), kept consistent across all charts.

## Files
index.html, styles.css, data.js (all questions + config), app.js (flow, scoring, charts, image),
logo-mark.png / logo-lockup.png / favicon.png, google-apps-script.gs, admin.html, vercel.json.

Note: Part 1 measures personal preference and Part 2 measures organizational focus. Both map to
the same four quadrants, so the overlay is a valid directional comparison, labeled as such.

## Deploy (its own GitHub repo + Vercel project)
1. New GitHub repo (e.g. `whole-brain-alignment`), upload everything in this folder
   (drag the contents, not the folder; include the `fonts` folder).
2. Vercel: Add New, Project, Import the repo, Framework Preset = Other, Deploy.
3. Optional Google Sheet capture: same steps as the other apps, using this app's own Sheet
   and `ADMIN_KEY`, then paste the web app URL into `SHEET_ENDPOINT` in `data.js`.

## Run locally
Open index.html, or run `python3 -m http.server` in this folder.
