/**
 * Aggregated Chart Renderer (Chart.js + Zero-Dependency Fallback)
 * Renders only aggregated platform, campaign, sentiment, and channel-readiness charts.
 */

(function (global) {
  const instances = {};

  function destroyChart(id) {
    if (instances[id]) {
      instances[id].destroy();
      delete instances[id];
    }
  }

  function formatIN(num) {
    if (num === null || num === undefined || Number.isNaN(num)) return "Awaiting";
    return Number(num).toLocaleString("en-IN");
  }

  function renderFallbackBars(containerId, items, valueFormatter) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = "";
    el.classList.add("active");

    if (!items.length) {
      const p = document.createElement("p");
      p.className = "card-sub";
      p.textContent = "No aggregated records available yet for this view.";
      el.appendChild(p);
      return;
    }

    const max = Math.max(...items.map((i) => i.value || 0), 1);
    const list = document.createElement("div");
    list.className = "fb-list";

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "fb-row";

      const label = document.createElement("span");
      label.textContent = item.label;

      const track = document.createElement("div");
      track.className = "fb-track";
      const fill = document.createElement("div");
      fill.className = item.secondary ? "fb-fill secondary" : "fb-fill";
      fill.style.width = `${Math.max(4, Math.round(((item.value || 0) / max) * 100))}%`;
      track.appendChild(fill);

      const val = document.createElement("strong");
      val.textContent = valueFormatter ? valueFormatter(item.value) : formatIN(item.value);

      row.appendChild(label);
      row.appendChild(track);
      row.appendChild(val);
      list.appendChild(row);
    });

    el.appendChild(list);
  }

  function clearFallback(containerId, canvasId) {
    const fb = document.getElementById(containerId);
    const canvas = document.getElementById(canvasId);
    if (fb) {
      fb.classList.remove("active");
      fb.innerHTML = "";
    }
    if (canvas) {
      canvas.style.display = "block";
    }
  }

  function hideCanvasShowFallback(canvasId, containerId, items, formatter) {
    const canvas = document.getElementById(canvasId);
    if (canvas) canvas.style.display = "none";
    renderFallbackBars(containerId, items, formatter);
  }

  function renderAll(state) {
    const useChartJs = typeof global.Chart === "function";

    // 1. Platform Performance (only platforms with numeric likes/views)
    const activePlatforms = state.platforms.filter(
      (p) => p.views !== null || p.likes !== null
    );
    if (useChartJs) {
      clearFallback("fallback-platforms", "chart-platforms");
      destroyChart("platforms");
      const ctx = document.getElementById("chart-platforms");
      if (ctx) {
        instances.platforms = new global.Chart(ctx, {
          type: "bar",
          data: {
            labels: activePlatforms.map((p) => p.platform),
            datasets: [
              {
                label: "Views",
                data: activePlatforms.map((p) => p.views || 0),
                backgroundColor: "#1b4d3e",
                borderRadius: 6
              },
              {
                label: "Likes",
                data: activePlatforms.map((p) => p.likes || 0),
                backgroundColor: "#2563eb",
                borderRadius: 6
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: "bottom" } },
            scales: { y: { beginAtZero: true } }
          }
        });
      }
    } else {
      hideCanvasShowFallback(
        "chart-platforms",
        "fallback-platforms",
        activePlatforms.map((p) => ({
          label: p.platform,
          value: p.views ?? p.likes ?? 0
        }))
      );
    }

    // 2. Campaign Comparison (Reach, Shares, Website Clicks)
    const campaigns = state.campaigns;
    if (useChartJs) {
      clearFallback("fallback-campaigns", "chart-campaigns");
      destroyChart("campaigns");
      const ctx = document.getElementById("chart-campaigns");
      if (ctx) {
        instances.campaigns = new global.Chart(ctx, {
          type: "bar",
          data: {
            labels: campaigns.map((c) => c.campaign.replace(/\s*\(.*?\)/g, "")),
            datasets: [
              {
                label: "Reach",
                data: campaigns.map((c) => c.reach || 0),
                backgroundColor: "#0f766e",
                borderRadius: 6
              },
              {
                label: "Shares",
                data: campaigns.map((c) => c.shares || 0),
                backgroundColor: "#d97706",
                borderRadius: 6
              },
              {
                label: "Website Clicks",
                data: campaigns.map((c) => c.websiteClicks || 0),
                backgroundColor: "#6d28d9",
                borderRadius: 6
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: "bottom" } },
            scales: { y: { beginAtZero: true } }
          }
        });
      }
    } else {
      hideCanvasShowFallback(
        "chart-campaigns",
        "fallback-campaigns",
        campaigns.map((c) => ({
          label: c.campaign.replace(/\s*\(.*?\)/g, ""),
          value: c.reach || 0,
          secondary: true
        }))
      );
    }

    // 3. Aggregated Sentiment & Completion
    const primaryCamp = campaigns.find((c) => c.positiveSentimentPct !== null) || campaigns[0];
    const pos = primaryCamp?.positiveSentimentPct ?? null;
    const comp = primaryCamp?.videoCompletionPct ?? null;

    if (useChartJs && pos !== null) {
      clearFallback("fallback-sentiment", "chart-sentiment");
      destroyChart("sentiment");
      const ctx = document.getElementById("chart-sentiment");
      if (ctx) {
        instances.sentiment = new global.Chart(ctx, {
          type: "doughnut",
          data: {
            labels: [
              `Positive Sentiment (${pos}%)`,
              `Neutral / Negative (Unsplit in Brief: ${100 - pos}%)`,
              `Video Completion Rate (${comp ?? 0}%)`
            ],
            datasets: [
              {
                data: [pos, Math.max(0, 100 - pos), comp ?? 0],
                backgroundColor: ["#16a34a", "#cbd5e1", "#2563eb"],
                borderWidth: 1
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: "bottom" } }
          }
        });
      }
    } else {
      const items = [];
      if (pos !== null) items.push({ label: "Positive Sentiment", value: pos });
      if (comp !== null) items.push({ label: "Video Completion", value: comp, secondary: true });
      hideCanvasShowFallback("chart-sentiment", "fallback-sentiment", items, (v) => `${v}%`);
    }

    // 4. Channel Readiness Inventory (Live/Manual vs Sample vs Not Ready)
    const counts = { liveOrManual: 0, sample: 0, notReady: 0 };
    state.platforms.forEach((p) => {
      if (p.status === "live" || p.status === "manual_uploaded") counts.liveOrManual += 1;
      else if (p.status === "sample") counts.sample += 1;
      else counts.notReady += 1;
    });

    if (useChartJs) {
      clearFallback("fallback-readiness", "chart-readiness");
      destroyChart("readiness");
      const ctx = document.getElementById("chart-readiness");
      if (ctx) {
        instances.readiness = new global.Chart(ctx, {
          type: "doughnut",
          data: {
            labels: [
              `Connected / Manual Upload (${counts.liveOrManual})`,
              `Sample Fallback (${counts.sample})`,
              `Awaiting Output (${counts.notReady})`
            ],
            datasets: [
              {
                data: [counts.liveOrManual, counts.sample, counts.notReady],
                backgroundColor: ["#16a34a", "#f59e0b", "#94a3b8"],
                borderWidth: 1
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: "bottom" } }
          }
        });
      }
    } else {
      hideCanvasShowFallback(
        "chart-readiness",
        "fallback-readiness",
        [
          { label: "Live / Manual", value: counts.liveOrManual },
          { label: "Sample Fallback", value: counts.sample, secondary: true },
          { label: "Awaiting Output", value: counts.notReady }
        ],
        (v) => `${v} platforms`
      );
    }
  }

  global.CWSCharts = { renderAll };
})(window);
