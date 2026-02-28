# YouTube Channel Analyzer

A production-ready React + TypeScript application for analyzing public YouTube channels using the YouTube Data API v3. Enter a channel URL, handle, or ID and a valid YouTube API key to fetch live channel and video data. The app visualizes performance through charts, heatmaps, and keyword analysis.

## Key Features

- Channel Overview: subscribers, total views, video count, channel age, and thumbnails
- Video Analytics: per-video views, engagement trends, and top-performing videos
- Upload Heatmap: day/hour upload frequency and intensity
- Keyword & Hashtag Analysis: extracted from titles and descriptions with cleaning
- Engagement KPIs: average views, likes, comments and engagement rate
- Performance Insights: outlier detection, trend comparisons, and exportable results
- Responsive UI: Tailwind CSS + shadcn/ui components
- Fully type-checked with TypeScript and optimized with Vite (code-splitting)

## Quick Start

Prerequisites:

- Node.js 18+ or compatible runtime
- A valid YouTube Data API v3 key (from Google Cloud Console)

Install dependencies and run locally:

```bash
npm install
npm run dev
```

Open http://localhost:8080 and enter a channel URL/handle and your API key to analyze.

Build for production:

```bash
npm run build
npm run preview
```

## API Key & Security

- The app uses a user-provided YouTube API key to call the YouTube Data API v3. For development the key is entered in the UI and kept in memory only.
- For production, do NOT embed API keys in client code. Instead implement a backend proxy to keep keys secure and to centralize quota usage.

Recommended production approach:

1. Create a small backend endpoint that receives a channel identifier from the client.
2. Backend performs the YouTube API requests using a server-side API key.
3. Backend returns only the sanitized results to the client.

## Important Notes & Known Issues

- Text sanitization: the app decodes HTML entities and strips URLs before keyword/hashtag extraction.
- Hashtag filtering: numeric-only or invalid hashtags (e.g., `#39`, `#http`) are filtered out.
- Upload frequency: calculated using first and last video publish dates (daysBetween) for accurate per-week estimates.

If you see HTML entities like `&#39;` rendered in titles, ensure the latest version of `src/lib/helpers.ts` and `src/components/charts/WordCloud.tsx` are present (they perform decoding and sanitization).

## Project Structure

Key files:

- `src/components/ChannelAnalyzer.tsx` — main orchestrator for API calls and validation
- `src/components/ChannelStats.tsx` — channel overview cards and KPIs
- `src/components/charts/VideoAnalytics.tsx` — charts for views and engagement
- `src/components/charts/UploadHeatmap.tsx` — upload pattern heatmap
- `src/components/charts/WordCloud.tsx` — keyword and hashtag extraction
- `src/lib/helpers.ts` — utilities: `sanitizeText`, `parseIsoDuration`, `fetchWithRetry`, etc.

## Recommended Improvements (short-term roadmap)

- Move API calls to a backend proxy to secure API keys and centralize quota
- Add correlation analysis (upload time vs. views, duration vs. engagement)
- Add outlier detection and trend comparison (first 10 vs last 10 videos)
- Add automated tests (unit + integration) and CI pipeline

## Contributing

Contributions are welcome. Please open issues or pull requests with clear descriptions. Follow existing code style and run linting before submitting:

```bash
npm run lint
npm run build
```

## License & Contact

This project is provided as-is. For questions or collaboration, open an issue or contact the repository owner.

---

Generated and updated on February 25, 2026.
