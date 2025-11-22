# Stock Search Platform

Multi-client stock research and simulated trading suite composed of a Node/Express API, an Angular web SPA, and a SwiftUI iOS application. The backend proxies Finnhub and Polygon market-data providers, normalizes responses, and persists a single user’s watchlist/portfolio in MongoDB Atlas so that all clients share state.

## Features

- **Ticker discovery** with Finnhub-powered autocomplete.
- **Quote dashboard** showing realtime price, market status, peers, fundamentals, and company metadata.
- **News, insights, and charts** (hourly, historical OHLC, analyst trends, EPS surprises) rendered with Highcharts/Highstock on web and inside WKWebViews on iOS.
- **Simulated trading** with wallet balance management, buy/sell flows that update average cost & holdings, and synced watchlist/portfolio across devices.
- **Cross-platform reach**: Angular 17 SPA for the web and a native SwiftUI front-end for iOS, both backed by the same API.

## Repository Layout

```
Stock-Search-Platform/
├── backend/            # Node/Express API + MongoDB integration, serves built Angular assets
│   ├── server.js
│   └── public/         # Production Angular build served by Express
├── frontend/           # Angular 17 client (development source)
│   ├── src/app/        # Feature modules, components, and services
│   └── dist/           # Build output (mirrors backend/public for hosting)
└── iOS-App/Stocks/     # SwiftUI iOS project with Highcharts-powered WebViews
```

## Prerequisites

- Node.js 18+ and npm
- Angular CLI 17 (`npm install -g @angular/cli`)
- Xcode 15+ (for running the iOS app or building the SwiftUI client)
- MongoDB Atlas cluster (or self-hosted MongoDB) with credentials
- Finnhub and Polygon API keys

## Backend Setup

1. `cd backend`
2. `cp env.example .env` and fill in the values for:
   - `FINNHUB_API_KEY`
   - `POLYGON_API_KEY`
   - `MONGODB_URI`
   - optional overrides: `DEFAULT_USER_ID`, `PORT`
3. `npm install`
4. Start the server: `npm start` (defaults to `PORT=3000`)

### API Highlights

| Category        | Endpoint (GET unless noted)                        | Description                                             |
| --------------- | -------------------------------------------------- | ------------------------------------------------------- |
| Search          | `/api/stock-search/:query`, `/api/search/:ticker`  | Finnhub symbol search & company profile                 |
| Quotes & Peers  | `/api/quote/:ticker`, `/api/peer/:ticker`          | Latest OHLC quote + peer symbols                        |
| Aggregates      | `/api/hourly/:ticker/:from/:to`, `/api/historical/:ticker/:from/:to` | Polygon hourly & daily price history          |
| News            | `/api/news/:ticker(/:from/:to)`                    | Finnhub company news (default past 7 days)              |
| Insights        | `/api/insider/:ticker(/:to)`, `/api/trend/:ticker`, `/api/eps/:ticker` | Insider sentiment, analyst recs, EPS surprises |
| Portfolio       | `/api/portfolio`, `/api/portfolio/:symbol`, `/api/portfolio/quantity/:symbol` | Portfolio snapshots                         |
| Trading (POST)  | `/api/portfolio/buy`, `/api/portfolio/sell`        | Update holdings & wallet balance                        |
| Watchlist       | `/api/watchlist`, `/api/watchlist/:symbol`, `/api/watchlist/check/:ticker` | Manage saved tickers                         |
| Wallet          | `/api/balance`                                     | Returns current cash balance                            |

Responses are normalized JSON objects that the Angular & SwiftUI clients expect directly.

## Frontend (Angular) Setup

1. `cd frontend`
2. `npm install`
3. Configure `src/environments/environment.ts` with the backend base URL (default: `http://localhost:3000`).
4. Run `npm start` to launch `ng serve` at `http://localhost:4200`.

During production builds (`ng build --configuration production`), copy the `dist/frontend/browser` output into `backend/public` (already done in this repo) so Express can host the SPA.

### Key Components

- `SearchHomeComponent`: Autocomplete search, validation, and navigation to detail pages.
- `SearchDetailsComponent`: Aggregates summary, charts, news, insider sentiment, trading modals, and watchlist toggle.
- `WatchlistComponent` & `PortfolioComponent`: Use `StockService` to fetch stored holdings, hydrate with live quotes, and trigger trades/removals.
- `StockService`: Central RxJS-driven data orchestrator that caches the entire detail payload in a `BehaviorSubject`, refreshes quotes every 15 seconds while the market is “open,” and exposes helper endpoints for watchlist, portfolio, and balance interactions.

## iOS App (SwiftUI) Setup

1. Open `iOS-App/Stocks/Stocks.xcodeproj` in Xcode.
2. Update the backend base URL in `StockViewModel` (defaults to the Elastic Beanstalk deployment).
3. Configure the same API credentials that the backend expects.
4. Build & run on an iOS simulator or device.

Highlights:

- `StockViewModel` uses Combine + Alamofire to debounce autocomplete, fetch watchlist/portfolio/balance, and invoke buy/sell endpoints.
- `StockDetailView` mirrors the Angular detail page, embedding Highcharts visualizations through `hourlyChart.html`, `historicalChart.html`, `trendChart.html`, and `epsChart.html` loaded via `WKWebView`.
- `TradeSheet` provides modal buy/sell interactions with validation and confirmation toasts.

## Development Notes

- Both clients poll the backend every 15 seconds for quotes when `isMarketOpen()` detects the last update is within 5 minutes.
- MongoDB schema is minimal (single user with `balance`, `watchlist`, `portfolio` arrays). Extend it if you need multi-user support.


