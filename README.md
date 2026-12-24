# CWS Communication Analytics Dashboard

Centralized Communication Analytics Dashboard built with **HTML, CSS, and JavaScript** for the **Centre for Wildlife Studies (CWS), Bengaluru** (*Team The Ronins, Atria Institute of Technology*).

## What It Does
- Displays the agreed **chosen measures** alongside each measure's **Source Platform**, **Refresh Mode** (`Automatic Refresh` vs `Manual Upload`), and **Data Status** (`Sample / Hypothetical Data`, `Manual Upload`, `Automatic Refresh`, or `Not Ready`).
- **Automatic Refresh Connector:** Polls or manually triggers JSON endpoints from teammate refresh pipelines and clearly flags feeds that are not yet connected.
- **Manual Import Connector:** Supports `.csv` and `.json` uploads with automatic **Donor PII Stripping** and **Small-Bucket Suppression (`n < 5`)** so charts remain aggregated and never expose donor personal data.
- **Honest Data Policy:** Uses only the sample figures explicitly provided in the project brief (labeled `Sample / Hypothetical Data — Not Actual CWS Data`). Measures without sample or connected data display `Awaiting Output` rather than fabricated numbers.
- **Checks & Gaps Log:** Includes both an interactive in-app Checks & Gaps view and [`CHECKS.md`](./CHECKS.md).

## Project Structure
```text
cws-communication-dashboard/
├── index.html                  # Main dashboard shell & views
├── css/
│   └── styles.css              # Responsive conservation-themed dashboard styling
├── js/
│   ├── data-config.js          # Chosen measures, source/refresh map & brief sample data
│   ├── privacy.js              # Donor PII field stripper & aggregation guard
│   ├── connectors.js           # Automatic refresh fetcher & CSV/JSON manual importer
│   ├── charts.js               # Aggregated Chart.js + offline SVG/Canvas fallback charts
│   └── app.js                  # Dashboard controller, filters, checks & report generator
├── data/
│   ├── sample-cws-export.json  # Sample JSON export (hypothetical brief values only)
│   └── sample-manual-import.csv# Sample CSV for testing manual upload & PII stripping
├── CHECKS.md                   # Verification checks & team gaps record
└── README.md
```

## Run Locally
Open `index.html` directly in a browser, or serve via a static server:
```bash
python -m http.server 8080
```
Then visit `http://localhost:8080`.
