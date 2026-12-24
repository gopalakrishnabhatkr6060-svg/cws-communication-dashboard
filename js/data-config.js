/**
 * CWS Communication Analytics Dashboard — Scope, Source/Refresh Map & Brief Sample Data
 *
 * STRICT HONESTY RULE:
 * - Numeric sample defaults come ONLY from the CWS project brief provided by Team The Ronins.
 * - Measures without figures in the brief remain `null` (displayed as "Awaiting Output").
 * - No synthetic or fabricated CWS production results are generated.
 */

window.CWS_INITIAL_STATE = {
  organisation: "Centre for Wildlife Studies (CWS), Bengaluru",
  team: "Team The Ronins (Atria Institute of Technology)",
  globalMode: "sample", // "sample" | "mixed" | "live"
  lastSync: null,
  autoEndpoint: "",
  autoStatus: "not_connected",
  manualFileName: null,
  manualUploadedAt: null,

  platforms: [
    {
      platform: "Instagram",
      refreshMode: "automatic",
      likes: 5000,
      views: 50000,
      reach: null,
      shares: null,
      comments: null,
      status: "sample",
      note: "Sample likes & views from brief ('Save Elephants, Save Forests')"
    },
    {
      platform: "Facebook",
      refreshMode: "automatic",
      likes: 3000,
      views: 30000,
      reach: null,
      shares: null,
      comments: null,
      status: "sample",
      note: "Sample likes & views from brief ('Save Elephants, Save Forests')"
    },
    {
      platform: "YouTube",
      refreshMode: "automatic",
      likes: 2000,
      views: 10000,
      reach: null,
      shares: null,
      comments: null,
      status: "sample",
      note: "Sample likes & views from brief ('Save Elephants, Save Forests')"
    },
    {
      platform: "X (Twitter)",
      refreshMode: "automatic",
      likes: 1000,
      views: 15000,
      reach: null,
      shares: null,
      comments: null,
      status: "sample",
      note: "Sample likes & views from brief ('Save Elephants, Save Forests')"
    },
    {
      platform: "Website",
      refreshMode: "automatic",
      likes: null,
      views: null,
      reach: null,
      shares: null,
      comments: null,
      websiteClicks: 5000,
      status: "sample",
      note: "5,000 website clicks in Protect Elephants sample; bounce rate & session duration awaiting output"
    },
    {
      platform: "Email",
      refreshMode: "manual",
      likes: null,
      views: null,
      reach: null,
      shares: null,
      comments: null,
      status: "not_ready",
      note: "Open rate & CTR awaiting manual newsletter export"
    },
    {
      platform: "LinkedIn",
      refreshMode: "manual",
      likes: null,
      views: null,
      reach: null,
      shares: null,
      comments: null,
      status: "not_ready",
      note: "Awaiting manual LinkedIn analytics CSV export"
    },
    {
      platform: "Other Platforms",
      refreshMode: "manual",
      likes: null,
      views: null,
      reach: null,
      shares: null,
      comments: null,
      status: "not_ready",
      note: "Awaiting output from additional CWS communication channels"
    }
  ],

  campaigns: [
    {
      campaign: "Protect Elephants (30-Day Brief Sample)",
      source: "Multi-Platform",
      refreshMode: "automatic",
      reach: 100000,
      shares: 8000,
      comments: 2500,
      websiteClicks: 5000,
      newFollowers: 3000,
      videoCompletionPct: 65,
      positiveSentimentPct: 75,
      registrations: 1200,
      status: "sample"
    },
    {
      campaign: "Tiger Campaign (Brief Comparison Sample)",
      source: "Multi-Platform",
      refreshMode: "automatic",
      reach: 80000,
      shares: 12000,
      comments: null,
      websiteClicks: 7000,
      newFollowers: null,
      videoCompletionPct: null,
      positiveSentimentPct: null,
      registrations: null,
      status: "sample"
    }
  ],

  measures: [
    {
      id: "total_reach",
      category: "Audience",
      name: "Total Reach",
      source: "All Connected Platforms",
      platformFilter: "all",
      refreshMode: "automatic",
      value: 100000,
      unit: "count",
      status: "sample",
      privacyRule: "Aggregated campaign count only; no user-level IDs",
      note: "Brief dashboard & Protect Elephants 30-day sample"
    },
    {
      id: "total_engagement",
      category: "Engagement",
      name: "Total Engagement (Likes, Comments & Shares)",
      source: "Instagram, Facebook, YouTube, X",
      platformFilter: "Instagram",
      refreshMode: "automatic",
      value: 25000,
      unit: "count",
      status: "sample",
      privacyRule: "Aggregated interaction counts only",
      note: "Brief summary example (1,00,000 reach / 25,000 engagement)"
    },
    {
      id: "total_campaigns",
      category: "Campaign",
      name: "Total Campaigns Tracked",
      source: "All 8 Platforms",
      platformFilter: "all",
      refreshMode: "manual",
      value: 12,
      unit: "count",
      status: "sample",
      privacyRule: "Campaign-level metadata only",
      note: "Sample campaign count from brief"
    },
    {
      id: "platforms_connected",
      category: "Coverage",
      name: "Platforms in Scope",
      source: "IG, FB, YT, X, Web, Email, LI, Other",
      platformFilter: "all",
      refreshMode: "manual",
      value: 8,
      unit: "count",
      status: "sample",
      privacyRule: "Platform inventory only",
      note: "4 platforms have brief sample metrics; 4 await live/manual feeds"
    },
    {
      id: "platform_views",
      category: "Video & Reach",
      name: "Total Views (4 Sampled Social Platforms)",
      source: "Instagram, Facebook, YouTube, X",
      platformFilter: "YouTube",
      refreshMode: "automatic",
      value: 105000,
      unit: "count",
      status: "sample",
      privacyRule: "Aggregated view totals only",
      note: "IG 50k + FB 30k + YT 10k + X 15k (brief example)"
    },
    {
      id: "platform_likes",
      category: "Engagement",
      name: "Total Likes (4 Sampled Social Platforms)",
      source: "Instagram, Facebook, YouTube, X",
      platformFilter: "Instagram",
      refreshMode: "automatic",
      value: 11000,
      unit: "count",
      status: "sample",
      privacyRule: "Aggregated like totals only",
      note: "IG 5k + FB 3k + YT 2k + X 1k (brief example)"
    },
    {
      id: "total_shares",
      category: "Engagement",
      name: "Total Shares (Protect Elephants)",
      source: "Instagram, Facebook, YouTube, X",
      platformFilter: "Facebook",
      refreshMode: "automatic",
      value: 8000,
      unit: "count",
      status: "sample",
      privacyRule: "Aggregated share totals only",
      note: "Protect Elephants 30-day sample (Tiger comparison sample: 12,000)"
    },
    {
      id: "total_comments",
      category: "Engagement",
      name: "Total Comments (Protect Elephants)",
      source: "Instagram, Facebook, YouTube, X",
      platformFilter: "Instagram",
      refreshMode: "automatic",
      value: 2500,
      unit: "count",
      status: "sample",
      privacyRule: "No commenter handles or donor profiles stored/shown",
      note: "Protect Elephants 30-day sample"
    },
    {
      id: "website_clicks",
      category: "Website",
      name: "Website Clicks (Protect Elephants)",
      source: "Website & Social Referrals",
      platformFilter: "Website",
      refreshMode: "automatic",
      value: 5000,
      unit: "count",
      status: "sample",
      privacyRule: "Aggregated referral clicks; no visitor IPs",
      note: "Protect Elephants 30-day sample (Tiger comparison sample: 7,000)"
    },
    {
      id: "new_followers",
      category: "Audience Growth",
      name: "New Followers & Subscribers",
      source: "Instagram, Facebook, YouTube, X",
      platformFilter: "YouTube",
      refreshMode: "automatic",
      value: 3000,
      unit: "count",
      status: "sample",
      privacyRule: "Aggregated net growth only",
      note: "Protect Elephants 30-day sample"
    },
    {
      id: "video_completion_rate",
      category: "Video",
      name: "Video Completion Rate",
      source: "YouTube & Reels",
      platformFilter: "YouTube",
      refreshMode: "automatic",
      value: 65,
      unit: "percent",
      status: "sample",
      privacyRule: "Aggregated percentage only",
      note: "Protect Elephants 30-day sample"
    },
    {
      id: "positive_sentiment",
      category: "Sentiment",
      name: "Positive Public Sentiment",
      source: "Public Comment NLP Classifier",
      platformFilter: "all",
      refreshMode: "automatic",
      value: 75,
      unit: "percent",
      status: "sample",
      privacyRule: "Aggregated sentiment score; raw comment text excluded",
      note: "Protect Elephants 30-day sample (Neutral/Negative split not given in brief)"
    },
    {
      id: "campaign_registrations",
      category: "Campaign",
      name: "Campaign Registrations / Conversions",
      source: "Website / CRM Manual Export",
      platformFilter: "Website",
      refreshMode: "manual",
      value: 1200,
      unit: "count",
      status: "sample",
      privacyRule: "Total count only — donor names, emails, phones stripped on import",
      note: "Protect Elephants 30-day sample"
    },
    {
      id: "email_open_ctr",
      category: "Email",
      name: "Email Open Rate & CTR",
      source: "Email Newsletter Platform",
      platformFilter: "Email",
      refreshMode: "manual",
      value: null,
      unit: "percent",
      status: "not_ready",
      privacyRule: "Aggregated campaign rates only; subscriber emails stripped",
      note: "Not in brief sample — upload CSV/JSON export to populate"
    },
    {
      id: "linkedin_engagement",
      category: "Platform",
      name: "LinkedIn Reach & Engagement",
      source: "LinkedIn",
      platformFilter: "LinkedIn",
      refreshMode: "manual",
      value: null,
      unit: "count",
      status: "not_ready",
      privacyRule: "Aggregated page metrics only",
      note: "Not in brief sample — upload LinkedIn CSV/JSON export to populate"
    },
    {
      id: "geo_aggregated",
      category: "Geography",
      name: "Aggregated Audience Geography",
      source: "Website / Social Insights",
      platformFilter: "Other Platforms",
      refreshMode: "manual",
      value: null,
      unit: "count",
      status: "not_ready",
      privacyRule: "Country/State/City aggregated; buckets with n < 5 suppressed",
      note: "Awaiting export — donor/visitor personal locations never shown"
    }
  ],

  checks: [
    {
      title: "Measure & Source/Refresh Map Coverage",
      detail: "All agreed CWS measure categories from the brief display source platform, refresh mode (Automatic vs. Manual Upload), and readiness badge."
    },
    {
      title: "Honest Labeling & Zero Fabricated Numbers",
      detail: "Sample values match the brief only and carry Sample Data badges; Email, LinkedIn, and Geography remain marked Awaiting Output until connected."
    },
    {
      title: "Donor Personal Data Protection",
      detail: "PII sanitizer strips donor_name, email, phone, mobile, address, pan, aadhaar, upi, and donor_id fields before storing or rendering any upload."
    },
    {
      title: "Aggregated-Only Charts",
      detail: "Charts visualize only platform/campaign aggregates and suppress geographic buckets with fewer than 5 records."
    }
  ],

  gaps: [
    {
      owner: "Automatic-Refresh Teammate",
      detail: "Provide live FastAPI / scheduled collector JSON endpoint URL and enable CORS so the dashboard can poll Instagram, Facebook, YouTube, X, and Website metrics automatically."
    },
    {
      owner: "Manual-Import Teammate",
      detail: "Share actual exported CSV/JSON files for Email (open rate, CTR), LinkedIn, Campaign Registrations, and aggregated Geography."
    },
    {
      owner: "CWS Staff / Faculty Mentor",
      detail: "Confirm the final narrowed scope list of chosen measures, refresh cadence, and minimum aggregation threshold (currently n < 5) for donor privacy compliance."
    }
  ]
};
