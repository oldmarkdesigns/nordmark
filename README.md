# Nordmark - Modern Trading Terminal Prototype

A professional day trading platform prototype inspired by Infront/Bloomberg, built with modern web technologies. This is a **local-only, clickable prototype** with simulated market data.

## Features

- **Information-dense interface** optimized for 27" monitors
- **Dockable, resizable panels** using react-grid-layout
- **Real-time simulated market data** with Nordic equities
- **Professional dark theme** with clean, modern aesthetics
- **Keyboard-first workflows** for power users
- **Fully offline** - no backend or external APIs required

## Components

1. **Watchlist** - Market overview with 10-15 Nordic instruments
2. **Chart** - Candlestick chart with volume and VWAP overlay
3. **Order Book** - Level 2 market depth (bids/asks)
4. **Time & Sales** - Last 50 trades with color-coded aggressor
5. **Order Entry** - Place limit, market, and stop orders
6. **Orders** - View working, filled, and cancelled orders
7. **Positions & P&L** - Open positions with unrealized P&L
8. **Alerts & Messages** - System messages and order confirmations

## Getting Started

### Prerequisites

- Node.js 18+ (20+ recommended)
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:8000`

**Troubleshooting:**
- If you can't connect, make sure the server is actually running (check terminal output)
- Try accessing `http://127.0.0.1:8000` instead of `localhost:8000`
- Make sure port 8000 is not blocked by firewall
- Check that no other application is using port 8000: `lsof -ti:8000`

### Build

```bash
npm run build
```

## Keyboard Shortcuts

- **B** - Focus Buy button
- **S** - Focus Sell button
- **Cmd/Ctrl + K** - Instrument quick search (placeholder)
- **Cmd/Ctrl + R** - Reset layout
- **Esc** - Close dialogs

## Technical Stack

- **Vite** - Build tool and dev server
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Zustand** - State management
- **Tailwind CSS** - Styling
- **lightweight-charts** - Charting library
- **react-grid-layout** - Dockable panels

## Market Simulation

The prototype includes a fully simulated market engine that:

- Generates realistic price movements using random walk with mean reversion
- Updates at ~20 ticks per second
- Simulates order book depth (Level 2)
- Generates trade ticks
- Aggregates 1-minute candles
- Simulates order fills, partial fills, and rejections

All data is deterministic (fixed seed) for consistent testing.

## Design Philosophy

- **Information-dense** like Infront, but cleaner
- **Modern typography** and spacing
- **No flashy animations** - subtle, professional transitions only
- **Flat, calm aesthetic** - no gradients or heavy borders
- **Optimized for speed** - everything feels fast and deliberate

## Layout Persistence

Panel layouts are automatically saved to localStorage and restored on page reload.

## License

This is a prototype/demo project.
