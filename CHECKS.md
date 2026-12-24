# CWS Communication Analytics Dashboard — Checks & Gaps Record

**Project:** Communication Analytics Dashboard (Centre for Wildlife Studies, Bengaluru)  
**Team:** Team The Ronins, Atria Institute of Technology  
**Stack:** HTML5, CSS3, Vanilla JavaScript (+ Chart.js with offline Canvas/CSS fallback)

---

## 1. Record of Checks

| Check | Status | Observed Verification Notes |
| --- | --- | --- |
| JavaScript syntax (`node --check`) | Passed | Verified `data-config.js`, `privacy.js`, `connectors.js`, `charts.js`, and `app.js` with zero syntax errors. |
| Sample JSON schema & brief data parity | Passed | Verified `data/sample-cws-export.json` parses cleanly (8 platforms, 2 sample campaigns) and uses only hypothetical figures from the project brief. |
| Manual CSV import & Donor PII stripping | Passed | Tested `CWSConnectors.importManualFile` on `data/sample-manual-import.csv` (6 rows): stripped `donor_name` and `donor_email` with zero PII in parsed output objects (`4` platform rows, `2` campaign rows). |
| Small-bucket geographic suppression (`n < 5`) | Passed | Verified `CWSPrivacy.aggregateGeoBuckets` suppressed `Mysuru` (`1` record < `5`) into `Other Regions (Suppressed < 5)` while retaining `Bengaluru` (`5` records). |
| Local static asset serving | Passed | Served `index.html`, `css/styles.css`, all 5 `js/*.js` files, and both `data/*` files over local HTTP (`200 OK` on all 9 assets). |
| Interactive browser / team walkthrough | Pending Team Check | Needs visual/UX check with Team The Ronins and CWS staff in a desktop/mobile browser. |

---

## 2. Unresolved Gaps (Action Needed from Team / Staff / Mentor)

1. **Automatic-Refresh Teammate:** Provide the live FastAPI / scheduled collector JSON endpoint URL with CORS enabled for Instagram, Facebook, YouTube, X, and Website feeds.
2. **Manual-Import Teammate:** Supply real exported `.csv` / `.json` files for Email (open rate & CTR), LinkedIn, Campaign Registrations, and Aggregated Geography.
3. **CWS Staff / Faculty Mentor:** Confirm the final narrowed scope list from the field visit and confirm whether the small-bucket suppression threshold (`n < 5`) meets CWS donor data-safety policy.
4. **GitHub Push:** Local Git repository is committed on `main`; GitHub CLI (`gh auth login`) is not yet authenticated on this machine to create/push the remote repository.
