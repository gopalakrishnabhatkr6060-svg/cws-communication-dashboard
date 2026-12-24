# Teammate Handoff & Output Integration Contract

Use this guide when connecting real outputs from the **Automatic Refresh** pipeline and **Manual Upload** exports into the CWS Communication Analytics Dashboard.

## 1. Automatic Refresh JSON Endpoint Contract

Configure the URL in **Auto-Refresh & Manual Import -> JSON Output Endpoint URL** (or pass a FastAPI endpoint with CORS enabled for the dashboard origin).

Expected JSON shape:
```json
{
  "metadata": {
    "organisation": "Centre for Wildlife Studies (CWS), Bengaluru",
    "data_classification": "LIVE_PRODUCTION",
    "generated_at": "2026-12-24T18:00:00+05:30"
  },
  "summary": {
    "total_reach": 100000,
    "total_engagement": 25000,
    "total_campaigns": 12,
    "platforms_connected": 8
  },
  "platforms": [
    {
      "platform": "Instagram",
      "likes": 5000,
      "views": 50000,
      "reach": 40000,
      "shares": 3200,
      "comments": 1100
    }
  ],
  "campaigns": [
    {
      "campaign": "Protect Elephants",
      "source": "Multi-Platform",
      "reach": 100000,
      "shares": 8000,
      "comments": 2500,
      "websiteClicks": 5000,
      "newFollowers": 3000,
      "videoCompletionPct": 65,
      "positiveSentimentPct": 75,
      "registrations": 1200
    }
  ]
}
```

- Set `"data_classification": "SAMPLE_HYPOTHETICAL"` if returning sample/test payloads so the dashboard keeps the **Sample Data** badge.
- Omit `metadata.data_classification` (or use `"LIVE_PRODUCTION"`) for real connected outputs so measures switch to **Live Auto-Refresh**.

## 2. Manual Upload CSV / JSON Export Contract

For **Email**, **LinkedIn**, **Campaign Registrations**, or **Aggregated Geography**, upload `.csv` or `.json` via **Auto-Refresh & Manual Import**:
- Required/supported CSV headers: `record_type` (`platform_sample` or `campaign_sample`), `platform`, `campaign`, `reach`, `likes`, `views`, `shares`, `comments`, `website_clicks`, `new_followers`, `registrations`, `video_completion_rate_pct`, `positive_sentiment_pct`.
- Leave unknown/unavailable cells blank rather than entering estimates or zeroes.
- **Donor Personal Data Policy:** Any columns matching `donor_name`, `donor_email`, `phone`, `mobile`, `address`, `pan`, `aadhaar`, `upi`, `donor_id`, or `ip_address` are stripped by `js/privacy.js` before rendering, and geographic buckets with `n < 5` are suppressed into `Other Regions (Suppressed < 5)`.
