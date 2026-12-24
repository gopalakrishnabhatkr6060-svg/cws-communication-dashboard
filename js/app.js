/**
 * CWS Communication Analytics Dashboard — Main Controller
 */

(function () {
  function cloneInitialState() {
    return JSON.parse(JSON.stringify(window.CWS_INITIAL_STATE));
  }

  let state = cloneInitialState();
  let autoTimerId = null;

  const filters = {
    refreshMode: "all",
    platform: "all",
    status: "all"
  };

  function formatNumber(val, unit) {
    if (val === null || val === undefined) return "Awaiting Output";
    if (unit === "percent") return `${val}%`;
    return Number(val).toLocaleString("en-IN");
  }

  function statusBadgeSpec(status) {
    switch (status) {
      case "live":
        return { text: "Live Auto-Refresh", cls: "badge-live" };
      case "manual_uploaded":
        return { text: "Manual Upload", cls: "badge-manual" };
      case "sample":
        return { text: "Sample Data", cls: "badge-sample" };
      default:
        return { text: "Awaiting Output", cls: "badge-neutral" };
    }
  }

  function refreshModeBadgeSpec(mode) {
    return mode === "automatic"
      ? { text: "Automatic Refresh", cls: "badge-auto" }
      : { text: "Manual Upload", cls: "badge-manual" };
  }

  function makeBadge(text, cls) {
    const span = document.createElement("span");
    span.className = `badge ${cls}`;
    span.textContent = text;
    return span;
  }

  function switchView(viewName) {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });
    if (viewName === "overview") {
      window.CWSCharts.renderAll(state);
    }
  }

  function updateGlobalBadges() {
    const globalBadge = document.getElementById("global-data-badge");
    const banner = document.querySelector(".honesty-banner");
    const msg = document.getElementById("honesty-message");

    const hasLive = state.measures.some((m) => m.status === "live");
    const hasManual = state.measures.some((m) => m.status === "manual_uploaded");
    const hasSample = state.measures.some((m) => m.status === "sample");

    if (hasLive && !hasSample) {
      globalBadge.className = "badge badge-live";
      globalBadge.textContent = "Live Automatic Refresh Connected";
      banner.classList.add("is-live");
      msg.textContent =
        "Connected to live automatic-refresh data. All charts remain strictly aggregated with donor personal data excluded.";
    } else if (hasLive || hasManual) {
      globalBadge.className = "badge badge-manual";
      globalBadge.textContent = hasManual && !hasLive
        ? "Mixed: Manual Upload + Sample Fallback"
        : "Mixed: Connected Outputs + Sample Fallback";
      banner.classList.remove("is-live");
      msg.textContent =
        "Connected outputs are displayed with their source and upload/refresh label. Unconnected measures continue to show brief sample values or Awaiting Output without fabricating results.";
    } else {
      globalBadge.className = "badge badge-sample";
      globalBadge.textContent = "Sample Data Only (Not Actual CWS Data)";
      banner.classList.remove("is-live");
      msg.textContent =
        "Automatic refresh pipelines and live manual exports are not yet connected. Displayed figures use only the hypothetical sample values from the CWS project brief (labeled Sample), and unprovided metrics remain marked Awaiting Output.";
    }

    const updatedEl = document.getElementById("last-updated-label");
    if (updatedEl) {
      updatedEl.textContent = state.lastSync
        ? `Last update: ${new Date(state.lastSync).toLocaleString("en-IN")}`
        : "Last check: Sample baseline (not yet synced)";
    }
  }

  function renderKPIs() {
    const grid = document.getElementById("kpi-grid");
    grid.innerHTML = "";

    const filtered = state.measures.filter((m) => {
      if (filters.refreshMode !== "all" && m.refreshMode !== filters.refreshMode) return false;
      if (filters.platform !== "all" && m.platformFilter !== filters.platform && !m.source.includes(filters.platform)) {
        return false;
      }
      if (filters.status === "live") {
        if (m.status !== "live" && m.status !== "manual_uploaded") return false;
      } else if (filters.status !== "all" && m.status !== filters.status) {
        return false;
      }
      return true;
    });

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "card";
      empty.textContent = "No measures match the selected filters.";
      grid.appendChild(empty);
      return;
    }

    filtered.forEach((m) => {
      const card = document.createElement("article");
      card.className = "kpi-card";

      const top = document.createElement("div");
      top.className = "kpi-top";

      const left = document.createElement("div");
      const cat = document.createElement("div");
      cat.className = "kpi-category";
      cat.textContent = m.category;
      const title = document.createElement("div");
      title.className = "kpi-title";
      title.textContent = m.name;
      left.appendChild(cat);
      left.appendChild(title);

      const st = statusBadgeSpec(m.status);
      top.appendChild(left);
      top.appendChild(makeBadge(st.text, st.cls));

      const val = document.createElement("div");
      val.className = m.value === null ? "kpi-value is-missing" : "kpi-value";
      val.textContent = formatNumber(m.value, m.unit);

      const meta = document.createElement("div");
      meta.className = "kpi-meta";
      const rm = refreshModeBadgeSpec(m.refreshMode);
      meta.appendChild(makeBadge(`Source: ${m.source}`, "badge-neutral"));
      meta.appendChild(makeBadge(rm.text, rm.cls));

      const note = document.createElement("div");
      note.className = "kpi-note";
      note.textContent = m.note;

      card.appendChild(top);
      card.appendChild(val);
      card.appendChild(meta);
      card.appendChild(note);
      grid.appendChild(card);
    });
  }

  function renderScopeMapTable() {
    const tbody = document.querySelector("#scope-map-table tbody");
    tbody.innerHTML = "";

    state.measures.forEach((m) => {
      const tr = document.createElement("tr");
      const st = statusBadgeSpec(m.status);
      const rm = refreshModeBadgeSpec(m.refreshMode);

      const cols = [
        m.category,
        m.name,
        m.source,
        null, // refresh mode badge
        formatNumber(m.value, m.unit),
        null, // status badge
        m.privacyRule
      ];

      cols.forEach((val, idx) => {
        const td = document.createElement("td");
        if (idx === 3) td.appendChild(makeBadge(rm.text, rm.cls));
        else if (idx === 5) td.appendChild(makeBadge(st.text, st.cls));
        else td.textContent = val;
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });
  }

  function renderCampaignTable() {
    const tbody = document.querySelector("#campaigns-table tbody");
    tbody.innerHTML = "";

    state.campaigns.forEach((c) => {
      const tr = document.createElement("tr");
      const st = statusBadgeSpec(c.status);

      const cells = [
        c.campaign,
        c.source,
        formatNumber(c.reach, "count"),
        formatNumber(c.shares, "count"),
        formatNumber(c.comments, "count"),
        formatNumber(c.websiteClicks, "count"),
        formatNumber(c.registrations, "count")
      ];

      cells.forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });

      const statusTd = document.createElement("td");
      statusTd.appendChild(makeBadge(st.text, st.cls));
      tr.appendChild(statusTd);
      tbody.appendChild(tr);
    });
  }

  function renderInsights() {
    const list = document.getElementById("insights-list");
    list.innerHTML = "";

    const insights = [];
    const sortedByLikes = [...state.platforms]
      .filter((p) => p.likes !== null)
      .sort((a, b) => b.likes - a.likes);
    const sortedByViews = [...state.platforms]
      .filter((p) => p.views !== null)
      .sort((a, b) => b.views - a.views);

    if (sortedByLikes.length) {
      insights.push(
        `Highest sampled likes: ${sortedByLikes[0].platform} (${formatNumber(sortedByLikes[0].likes)} likes) — labeled ${statusBadgeSpec(sortedByLikes[0].status).text}.`
      );
    }
    if (sortedByViews.length) {
      insights.push(
        `Highest sampled views: ${sortedByViews[0].platform} (${formatNumber(sortedByViews[0].views)} views).`
      );
    }

    const elephant = state.campaigns.find((c) => c.campaign.toLowerCase().includes("elephant"));
    const tiger = state.campaigns.find((c) => c.campaign.toLowerCase().includes("tiger"));
    if (elephant && tiger) {
      insights.push(
        `Campaign comparison (Sample): Tiger Campaign reached ${formatNumber(tiger.reach)} vs. Protect Elephants ${formatNumber(elephant.reach)}, yet Tiger generated more shares (${formatNumber(tiger.shares)} vs. ${formatNumber(elephant.shares)}) and website clicks (${formatNumber(tiger.websiteClicks)} vs. ${formatNumber(elephant.websiteClicks)}).`
      );
    }

    const awaitingCount = state.measures.filter((m) => m.status === "not_ready").length;
    insights.push(
      `${awaitingCount} measure(s) remain marked "Awaiting Output" (e.g., Email, LinkedIn, Aggregated Geography) until real teammate exports or API endpoints are connected.`
    );

    insights.forEach((txt) => {
      const li = document.createElement("li");
      li.textContent = txt;
      list.appendChild(li);
    });
  }

  function renderChecksAndGaps() {
    const checksEl = document.getElementById("checks-list");
    const gapsEl = document.getElementById("gaps-list");
    checksEl.innerHTML = "";
    gapsEl.innerHTML = "";

    state.checks.forEach((chk) => {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = `${chk.title}: `;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(chk.detail));
      checksEl.appendChild(li);
    });

    state.gaps.forEach((gap) => {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = `[Ask ${gap.owner}] `;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(gap.detail));
      gapsEl.appendChild(li);
    });
  }

  function updateMeasure(id, value, status, note) {
    const m = state.measures.find((item) => item.id === id);
    if (!m) return;
    if (value !== null && value !== undefined) m.value = value;
    if (status) m.status = status;
    if (note) m.note = note;
  }

  function applyImportedData(result, modeStatus) {
    if (Array.isArray(result.platforms) && result.platforms.length) {
      result.platforms.forEach((incoming) => {
        const existing = state.platforms.find(
          (p) => p.platform.toLowerCase() === incoming.platform.toLowerCase()
        );
        if (existing) {
          Object.assign(existing, incoming, { status: modeStatus });
        } else {
          state.platforms.push({ ...incoming, status: modeStatus });
        }
      });

      const totalLikes = state.platforms.reduce((acc, p) => acc + (p.likes || 0), 0);
      const totalViews = state.platforms.reduce((acc, p) => acc + (p.views || 0), 0);
      if (totalLikes > 0) updateMeasure("platform_likes", totalLikes, modeStatus, `Aggregated from ${modeStatus === "live" ? "auto-refresh" : "manual upload"}`);
      if (totalViews > 0) updateMeasure("platform_views", totalViews, modeStatus, `Aggregated from ${modeStatus === "live" ? "auto-refresh" : "manual upload"}`);
    }

    if (Array.isArray(result.campaigns) && result.campaigns.length) {
      state.campaigns = result.campaigns.map((c) => ({
        ...c,
        status: modeStatus
      }));

      const firstCamp = state.campaigns[0];
      if (firstCamp.reach !== null) updateMeasure("total_reach", firstCamp.reach, modeStatus, `From ${firstCamp.campaign}`);
      if (firstCamp.shares !== null) updateMeasure("total_shares", firstCamp.shares, modeStatus, `From ${firstCamp.campaign}`);
      if (firstCamp.comments !== null) updateMeasure("total_comments", firstCamp.comments, modeStatus, `From ${firstCamp.campaign}`);
      if (firstCamp.websiteClicks !== null) updateMeasure("website_clicks", firstCamp.websiteClicks, modeStatus, `From ${firstCamp.campaign}`);
      if (firstCamp.newFollowers !== null) updateMeasure("new_followers", firstCamp.newFollowers, modeStatus, `From ${firstCamp.campaign}`);
      if (firstCamp.videoCompletionPct !== null) updateMeasure("video_completion_rate", firstCamp.videoCompletionPct, modeStatus, `From ${firstCamp.campaign}`);
      if (firstCamp.positiveSentimentPct !== null) updateMeasure("positive_sentiment", firstCamp.positiveSentimentPct, modeStatus, `From ${firstCamp.campaign}`);
      if (firstCamp.registrations !== null) updateMeasure("campaign_registrations", firstCamp.registrations, modeStatus, `From ${firstCamp.campaign}`);
    }

    if (result.summary) {
      if (result.summary.total_reach !== undefined) updateMeasure("total_reach", result.summary.total_reach, modeStatus);
      if (result.summary.total_engagement !== undefined) updateMeasure("total_engagement", result.summary.total_engagement, modeStatus);
      if (result.summary.total_campaigns !== undefined) updateMeasure("total_campaigns", result.summary.total_campaigns, modeStatus);
      if (result.summary.platforms_connected !== undefined) updateMeasure("platforms_connected", result.summary.platforms_connected, modeStatus);
    }

    state.lastSync = new Date().toISOString();
    renderAll();
  }

  function appendPrivacyAudit(message) {
    const box = document.getElementById("privacy-audit-log");
    const stamp = new Date().toLocaleTimeString("en-IN");
    box.textContent = `[${stamp}] ${message}\n${box.textContent}`.trim();
  }

  async function handleAutoRefresh(url) {
    const logEl = document.getElementById("auto-log");
    const pill = document.getElementById("auto-status-pill");
    try {
      const data = await window.CWSConnectors.fetchAutomaticRefresh(url);
      const targetStatus = data.isSamplePayload ? "sample" : "live";
      applyImportedData(data, targetStatus);

      pill.className = data.isSamplePayload ? "badge badge-sample" : "badge badge-live";
      pill.textContent = data.isSamplePayload ? "Connected (Sample JSON)" : "Connected (Live)";

      logEl.textContent =
        `Fetched from ${url} at ${new Date(data.fetchedAt).toLocaleTimeString("en-IN")}. ` +
        `Classification: ${data.isSamplePayload ? "Sample / Hypothetical JSON" : "Live Auto-Refresh"}. ` +
        `Stripped PII fields: ${data.strippedFields.length ? data.strippedFields.join(", ") : "None detected"}.`;

      appendPrivacyAudit(
        `Auto-refresh checked (${url}) — stripped PII fields: ${data.strippedFields.length ? data.strippedFields.join(", ") : "none"}.`
      );
      state.checks.unshift({
        title: "Automatic Refresh Endpoint Tested",
        detail: `Loaded ${url} (${data.isSamplePayload ? "Sample JSON" : "Live Feed"}) at ${new Date().toLocaleTimeString("en-IN")}.`
      });
      renderChecksAndGaps();
    } catch (err) {
      pill.className = "badge badge-warn";
      pill.textContent = "Not Connected";
      logEl.textContent =
        `Automatic refresh not connected (${err.message}). Keeping labeled Sample / Awaiting Output data without inventing results.`;
    }
  }

  function handleManualFileText(text, fileName) {
    const logEl = document.getElementById("manual-log");
    const pill = document.getElementById("manual-status-pill");
    try {
      const res = window.CWSConnectors.importManualFile(text, fileName);
      applyImportedData(res, "manual_uploaded");

      pill.className = "badge badge-manual";
      pill.textContent = `Manual Upload: ${fileName}`;

      const piiNote = res.strippedFields.length
        ? `Stripped donor PII columns: ${res.strippedFields.join(", ")}.`
        : "No donor PII columns found.";
      const geoNote = res.geoAudit.suppressedGroupCount
        ? `Suppressed ${res.geoAudit.suppressedGroupCount} small geographic bucket(s) (< 5 records).`
        : "Geographic aggregation check passed.";

      logEl.textContent =
        `Imported ${res.totalRows} row(s) from "${fileName}" at ${new Date(res.uploadedAt).toLocaleTimeString("en-IN")}. ` +
        `${piiNote} ${geoNote} All updated figures are labeled "Manual Upload".`;

      appendPrivacyAudit(`Manual upload "${fileName}": ${piiNote} ${geoNote}`);
      state.checks.unshift({
        title: "Manual CSV/JSON Import & PII Guard Verified",
        detail: `Imported "${fileName}" (${res.totalRows} rows). ${piiNote} ${geoNote}`
      });
      renderChecksAndGaps();
      switchView("overview");
    } catch (err) {
      pill.className = "badge badge-warn";
      pill.textContent = "Import Error";
      logEl.textContent = `Import failed: ${err.message}`;
    }
  }

  function exportSummaryReport() {
    const lines = [
      "# CWS Communication Analytics Dashboard — Status Report",
      `Generated: ${new Date().toISOString()}`,
      `Mode: ${document.getElementById("global-data-badge").textContent}`,
      "",
      "## Chosen Measures",
      ...state.measures.map(
        (m) =>
          `- **${m.name}** (${m.category}): ${formatNumber(m.value, m.unit)} | Source: ${m.source} | Refresh: ${m.refreshMode} | Status: ${statusBadgeSpec(m.status).text}`
      ),
      "",
      "## Checks Performed",
      ...state.checks.map((c) => `- [x] **${c.title}**: ${c.detail}`),
      "",
      "## Open Team Gaps",
      ...state.gaps.map((g) => `- [ ] **${g.owner}**: ${g.detail}`)
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cws-dashboard-summary-report.md";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function renderAll() {
    updateGlobalBadges();
    renderKPIs();
    renderScopeMapTable();
    renderCampaignTable();
    renderInsights();
    renderChecksAndGaps();
    window.CWSCharts.renderAll(state);
  }

  function bindEvents() {
    document.querySelectorAll(".nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.jump));
    });

    document.getElementById("filter-refresh-mode").addEventListener("change", (e) => {
      filters.refreshMode = e.target.value;
      renderKPIs();
    });

    document.getElementById("filter-platform").addEventListener("change", (e) => {
      filters.platform = e.target.value;
      renderKPIs();
    });

    document.getElementById("filter-status").addEventListener("change", (e) => {
      filters.status = e.target.value;
      renderKPIs();
    });

    document.getElementById("btn-trigger-refresh").addEventListener("click", () => {
      const url = document.getElementById("auto-endpoint-url").value.trim();
      if (!url) {
        switchView("connectors");
        document.getElementById("auto-log").textContent =
          "No live automatic-refresh endpoint configured yet. Enter your teammate's JSON URL or test with Load Local Sample JSON.";
        return;
      }
      handleAutoRefresh(url);
    });

    document.getElementById("auto-refresh-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const url = document.getElementById("auto-endpoint-url").value.trim();
      const intervalMs = Number(document.getElementById("auto-interval").value);
      if (autoTimerId) {
        clearInterval(autoTimerId);
        autoTimerId = null;
      }
      handleAutoRefresh(url);
      if (intervalMs > 0 && url) {
        autoTimerId = setInterval(() => handleAutoRefresh(url), intervalMs);
      }
    });

    document.getElementById("btn-test-sample-endpoint").addEventListener("click", () => {
      const sampleUrl = "./data/sample-cws-export.json";
      document.getElementById("auto-endpoint-url").value = sampleUrl;
      handleAutoRefresh(sampleUrl);
    });

    const dropZone = document.getElementById("drop-zone");
    const fileInput = document.getElementById("manual-file-input");

    dropZone.addEventListener("click", () => fileInput.click());
    dropZone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInput.click();
      }
    });

    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    });
    dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
      const file = e.dataTransfer.files?.[0];
      if (file) {
        file.text().then((txt) => handleManualFileText(txt, file.name));
      }
    });

    fileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) {
        file.text().then((txt) => handleManualFileText(txt, file.name));
      }
    });

    document.getElementById("btn-load-sample-csv").addEventListener("click", async () => {
      try {
        const res = await fetch("./data/sample-manual-import.csv", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        handleManualFileText(text, "sample-manual-import.csv");
      } catch (err) {
        // Fallback if opened via file:// where fetch('./data/...') may be blocked by browser CORS
        const fallbackCsv = [
          "record_type,platform,campaign,reach,likes,views,shares,comments,website_clicks,new_followers,registrations,video_completion_rate_pct,positive_sentiment_pct,donor_name,donor_email,donor_city",
          "platform_sample,Instagram,Save Elephants Save Forests,,5000,50000,,,,,,,,Test PII Redacted,test1@example.invalid,Bengaluru",
          "platform_sample,Facebook,Save Elephants Save Forests,,3000,30000,,,,,,,,Test PII Redacted,test2@example.invalid,Bengaluru",
          "platform_sample,YouTube,Save Elephants Save Forests,,2000,10000,,,,,,,,Test PII Redacted,test3@example.invalid,Bengaluru",
          "platform_sample,X (Twitter),Save Elephants Save Forests,,1000,15000,,,,,,,,Test PII Redacted,test4@example.invalid,Bengaluru",
          "campaign_sample,All Connected,Protect Elephants,100000,,,8000,2500,5000,3000,1200,65,75,Test PII Redacted,test5@example.invalid,Bengaluru",
          "campaign_sample,All Connected,Tiger Campaign,80000,,,12000,,7000,,,,,Test PII Redacted,test6@example.invalid,Mysuru"
        ].join("\n");
        handleManualFileText(fallbackCsv, "sample-manual-import.csv (embedded fallback)");
      }
    });

    document.getElementById("btn-reset-data").addEventListener("click", () => {
      if (autoTimerId) {
        clearInterval(autoTimerId);
        autoTimerId = null;
      }
      state = cloneInitialState();
      document.getElementById("auto-status-pill").className = "badge badge-warn";
      document.getElementById("auto-status-pill").textContent = "Not Connected";
      document.getElementById("manual-status-pill").className = "badge badge-neutral";
      document.getElementById("manual-status-pill").textContent = "No File Uploaded";
      renderAll();
    });

    document.getElementById("btn-export-report").addEventListener("click", exportSummaryReport);
    document.getElementById("btn-print-view").addEventListener("click", () => window.print());
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    renderAll();
  });
})();
