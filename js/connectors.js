/**
 * Data Connectors: Automatic Refresh (JSON fetch) & Manual Import (CSV/JSON upload)
 * Enforces CWSPrivacy sanitization before returning data to the dashboard state.
 */

(function (global) {
  function parseCSV(text) {
    const lines = [];
    let current = "";
    let row = [];
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (ch === '"') {
        if (inQuotes && next === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        row.push(current.trim());
        current = "";
      } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
        if (ch === "\r" && next === "\n") i += 1;
        row.push(current.trim());
        if (row.some((cell) => cell !== "")) {
          lines.push(row);
        }
        row = [];
        current = "";
      } else {
        current += ch;
      }
    }

    if (current.length > 0 || row.length > 0) {
      row.push(current.trim());
      if (row.some((cell) => cell !== "")) {
        lines.push(row);
      }
    }

    if (lines.length < 2) return [];
    const headers = lines[0].map((h) => h.trim());
    return lines.slice(1).map((vals) => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = vals[idx] !== undefined ? vals[idx] : "";
      });
      return obj;
    });
  }

  function toNum(val) {
    if (val === null || val === undefined) return null;
    const cleaned = String(val).replace(/,/g, "").trim();
    if (cleaned === "") return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }

  async function fetchAutomaticRefresh(url) {
    const cleanUrl = String(url || "").trim();
    if (!cleanUrl) {
      throw new Error("Please enter an automatic refresh JSON endpoint URL.");
    }

    const res = await fetch(cleanUrl, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Endpoint returned HTTP ${res.status} (${res.statusText || "Error"})`);
    }

    const payload = await res.json();
    const isSamplePayload =
      payload?.metadata?.data_classification === "SAMPLE_HYPOTHETICAL";

    const rawPlatforms = Array.isArray(payload.platforms) ? payload.platforms : [];
    const rawCampaigns = Array.isArray(payload.campaigns) ? payload.campaigns : [];

    const pSan = global.CWSPrivacy.sanitizeRecords(rawPlatforms);
    const cSan = global.CWSPrivacy.sanitizeRecords(rawCampaigns);

    return {
      isSamplePayload,
      summary: payload.summary || {},
      platforms: pSan.sanitizedRows,
      campaigns: cSan.sanitizedRows,
      strippedFields: Array.from(new Set([...pSan.strippedFields, ...cSan.strippedFields])),
      fetchedAt: new Date().toISOString()
    };
  }

  function importManualFile(fileText, fileName) {
    const lower = String(fileName || "").toLowerCase();
    let rawRows = [];
    let jsonPayload = null;

    if (lower.endsWith(".json")) {
      jsonPayload = JSON.parse(fileText);
      if (Array.isArray(jsonPayload)) {
        rawRows = jsonPayload;
      } else {
        rawRows = [
          ...(Array.isArray(jsonPayload.platforms) ? jsonPayload.platforms : []),
          ...(Array.isArray(jsonPayload.campaigns) ? jsonPayload.campaigns : []),
          ...(Array.isArray(jsonPayload.rows) ? jsonPayload.rows : [])
        ];
      }
    } else if (lower.endsWith(".csv")) {
      rawRows = parseCSV(fileText);
    } else {
      throw new Error("Unsupported file type. Please upload a .csv or .json file.");
    }

    if (!rawRows.length && !jsonPayload?.summary) {
      throw new Error("No data rows found in the uploaded file.");
    }

    const geoAudit = global.CWSPrivacy.aggregateGeoBuckets(rawRows, 5);
    const sanitized = global.CWSPrivacy.sanitizeRecords(rawRows);

    const platforms = [];
    const campaigns = [];

    sanitized.sanitizedRows.forEach((row) => {
      const rType = String(row.record_type || "").toLowerCase();
      const platform = row.platform ? String(row.platform).trim() : "";
      const campaign = row.campaign ? String(row.campaign).trim() : "";

      if (rType === "campaign_sample" || (campaign && (!platform || platform.toLowerCase() === "all connected"))) {
        campaigns.push({
          campaign: campaign || "Manual Campaign",
          source: platform || "Manual CSV/JSON",
          refreshMode: "manual",
          reach: toNum(row.reach),
          shares: toNum(row.shares),
          comments: toNum(row.comments),
          websiteClicks: toNum(row.website_clicks),
          newFollowers: toNum(row.new_followers),
          videoCompletionPct: toNum(row.video_completion_rate_pct),
          positiveSentimentPct: toNum(row.positive_sentiment_pct),
          registrations: toNum(row.registrations),
          status: "manual_uploaded"
        });
      } else if (platform) {
        platforms.push({
          platform,
          refreshMode: "manual",
          likes: toNum(row.likes),
          views: toNum(row.views),
          reach: toNum(row.reach),
          shares: toNum(row.shares),
          comments: toNum(row.comments),
          websiteClicks: toNum(row.website_clicks),
          status: "manual_uploaded",
          note: `Manually imported from ${fileName}`
        });
      }
    });

    return {
      fileName,
      uploadedAt: new Date().toISOString(),
      totalRows: sanitized.totalRows,
      strippedFields: sanitized.strippedFields,
      geoAudit,
      summary: jsonPayload?.summary || null,
      platforms,
      campaigns
    };
  }

  global.CWSConnectors = {
    parseCSV,
    fetchAutomaticRefresh,
    importManualFile
  };
})(window);
