import type { Instrument, PriceUpdate, OrderBook, OrderBookLevel, Trade, Candle } from '../types';

// Deterministic random number generator
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
}

const random = new SeededRandom(12345);

// Nordic instruments
export const INSTRUMENTS: Instrument[] = [
  { symbol: 'VOLV-B.ST', name: 'Volvo B', basePrice: 245.50, currency: 'SEK' },
  { symbol: 'ERICSSON.ST', name: 'Ericsson', basePrice: 68.20, currency: 'SEK' },
  { symbol: 'ASSA-B.ST', name: 'Assa Abloy B', basePrice: 312.80, currency: 'SEK' },
  { symbol: 'ATCO-A.ST', name: 'Atlas Copco A', basePrice: 198.40, currency: 'SEK' },
  { symbol: 'SWED-A.ST', name: 'Swedbank A', basePrice: 156.30, currency: 'SEK' },
  { symbol: 'SHB-A.ST', name: 'Handelsbanken A', basePrice: 142.90, currency: 'SEK' },
  { symbol: 'NDA-SE.ST', name: 'Nordea Bank', basePrice: 134.60, currency: 'SEK' },
  { symbol: 'SAND.ST', name: 'Sandvik', basePrice: 267.10, currency: 'SEK' },
  { symbol: 'SKF-B.ST', name: 'SKF B', basePrice: 189.20, currency: 'SEK' },
  { symbol: 'HM-B.ST', name: 'H&M B', basePrice: 178.50, currency: 'SEK' },
  { symbol: 'OMXS30', name: 'OMX Stockholm 30', basePrice: 2345.60, currency: 'SEK' },
  { symbol: 'ABB.ST', name: 'ABB', basePrice: 523.40, currency: 'SEK' },
  { symbol: 'ALFA.ST', name: 'Alfa Laval', basePrice: 412.80, currency: 'SEK' },
  { symbol: 'AZN.ST', name: 'AstraZeneca', basePrice: 1245.30, currency: 'SEK' },
  { symbol: 'BOL.ST', name: 'Boliden', basePrice: 312.60, currency: 'SEK' },
  { symbol: 'ELUX-B.ST', name: 'Electrolux B', basePrice: 145.20, currency: 'SEK' },
  { symbol: 'GETI-B.ST', name: 'Getinge B', basePrice: 198.70, currency: 'SEK' },
  { symbol: 'INVE-B.ST', name: 'Investor B', basePrice: 245.80, currency: 'SEK' },
  { symbol: 'KINV-B.ST', name: 'Kinnevik B', basePrice: 134.50, currency: 'SEK' },
  { symbol: 'LUND-B.ST', name: 'Lundbergs B', basePrice: 567.20, currency: 'SEK' },
  { symbol: 'SCA-B.ST', name: 'SCA B', basePrice: 178.90, currency: 'SEK' },
  { symbol: 'SEB-A.ST', name: 'SEB A', basePrice: 156.40, currency: 'SEK' },
  { symbol: 'SWMA.ST', name: 'Swedish Match', basePrice: 89.30, currency: 'SEK' },
  { symbol: 'TEL2-B.ST', name: 'Tele2 B', basePrice: 112.60, currency: 'SEK' },
  { symbol: 'TELIA.ST', name: 'Telia', basePrice: 45.80, currency: 'SEK' },
];

export class MarketEngine {
  private prices: Map<string, number> = new Map();
  private candles: Map<string, Candle[]> = new Map();
  private orderBooks: Map<string, OrderBook> = new Map();
  private lastTradeId = 0;
  private updateInterval?: number;

  constructor() {
    INSTRUMENTS.forEach(instrument => {
      this.prices.set(instrument.symbol, instrument.basePrice);
      this.candles.set(instrument.symbol, []);
      this.initializeOrderBook(instrument.symbol, instrument.basePrice);
      // Generate initial historical candles for realistic chart
      this.generateInitialCandles(instrument.symbol, instrument.basePrice);
    });
  }

  private generateInitialCandles(symbol: string, basePrice: number): void {
    const candles: Candle[] = [];
    const now = Date.now();
    const oneMinute = 60000;
    let currentPrice = basePrice;
    
    // Generate 200 candles going back in time
    for (let i = 200; i >= 0; i--) {
      const candleTime = now - (i * oneMinute);
      
      // More realistic price movement with trend and volatility
      const volatility = currentPrice * 0.002; // 0.2% volatility
      const trend = (random.next() - 0.48) * 0.0005; // Slight upward bias
      const priceChange = (random.next() - 0.5) * volatility * 2 + trend * currentPrice;
      
      const open = currentPrice;
      const close = Math.max(0.01, open + priceChange);
      
      // Generate realistic high and low with wicks
      const bodyRange = Math.abs(close - open);
      const wickSize = bodyRange * (0.5 + random.next() * 1.5); // Wicks 0.5x to 2x body size
      const high = Math.max(open, close) + wickSize * random.next();
      const low = Math.min(open, close) - wickSize * random.next();
      
      // Ensure high >= max(open, close) and low <= min(open, close)
      const actualHigh = Math.max(high, open, close);
      const actualLow = Math.min(low, open, close);
      
      const volume = Math.floor(random.next() * 8000) + 500; // Varied volume
      
      candles.push({
        time: candleTime,
        open,
        high: actualHigh,
        low: actualLow,
        close,
        volume,
      });
      
      currentPrice = close; // Next candle opens at previous close
    }
    
    this.candles.set(symbol, candles);
    this.prices.set(symbol, currentPrice);
  }

  private initializeOrderBook(symbol: string, basePrice: number): void {
    const spread = basePrice * 0.001; // 0.1% spread
    const bids: OrderBookLevel[] = [];
    const asks: OrderBookLevel[] = [];

    for (let i = 0; i < 10; i++) {
      const bidPrice = basePrice - spread * (i + 1) - (random.next() * spread * 0.5);
      const askPrice = basePrice + spread * (i + 1) + (random.next() * spread * 0.5);
      bids.push({
        price: Math.round(bidPrice * 100) / 100,
        size: Math.floor(random.next() * 1000) + 100,
      });
      asks.push({
        price: Math.round(askPrice * 100) / 100,
        size: Math.floor(random.next() * 1000) + 100,
      });
    }

    bids.sort((a, b) => b.price - a.price);
    asks.sort((a, b) => a.price - b.price);

    this.orderBooks.set(symbol, {
      symbol,
      bids,
      asks,
      timestamp: Date.now(),
    });
  }

  start(onUpdate: (updates: {
    priceUpdates: PriceUpdate[];
    orderBooks: OrderBook[];
    trades: Trade[];
  }) => void): void {
    const updateRate = 500; // ~2 updates/sec (calm, readable)
    let lastCandleTime = Date.now();

    this.updateInterval = window.setInterval(() => {
      const now = Date.now();
      const priceUpdates: PriceUpdate[] = [];
      const orderBooks: OrderBook[] = [];
      const trades: Trade[] = [];

      INSTRUMENTS.forEach(instrument => {
        const currentPrice = this.prices.get(instrument.symbol) || instrument.basePrice;
        
        // Random walk with mean reversion
        const volatility = currentPrice * 0.0002; // 0.02% volatility
        const change = (random.next() - 0.5) * volatility * 2;
        const newPrice = Math.max(0.01, currentPrice + change);
        const changeAmount = newPrice - instrument.basePrice;
        const changePercent = (changeAmount / instrument.basePrice) * 100;

        this.prices.set(instrument.symbol, newPrice);

        // Update order book
        const orderBook = this.orderBooks.get(instrument.symbol)!;
        this.updateOrderBook(orderBook, newPrice);
        orderBooks.push({ ...orderBook, timestamp: now });

        // Generate trades occasionally
        if (random.next() > 0.7) {
          const trade: Trade = {
            id: `T${++this.lastTradeId}`,
            symbol: instrument.symbol,
            price: newPrice,
            size: Math.floor(random.next() * 500) + 10,
            timestamp: now,
            side: random.next() > 0.5 ? 'buy' : 'sell',
          };
          trades.push(trade);
        }

        // Generate price update
        priceUpdates.push({
          symbol: instrument.symbol,
          last: newPrice,
          change: changeAmount,
          changePercent,
          volume: Math.floor(random.next() * 10000) + 1000,
          timestamp: now,
        });

        // Update candles every minute
        if (now - lastCandleTime >= 60000) {
          this.updateCandle(instrument.symbol, newPrice);
          lastCandleTime = now;
        }
      });

      onUpdate({ priceUpdates, orderBooks, trades });
    }, updateRate);
  }

  private updateOrderBook(book: OrderBook, newPrice: number): void {
    const spread = newPrice * 0.001;
    
    // Update bid side
    book.bids.forEach((bid, i) => {
      const targetPrice = newPrice - spread * (i + 1) - (random.next() * spread * 0.3);
      bid.price = Math.round(targetPrice * 100) / 100;
      bid.size = Math.max(10, bid.size + Math.floor((random.next() - 0.5) * 200));
    });

    // Update ask side
    book.asks.forEach((ask, i) => {
      const targetPrice = newPrice + spread * (i + 1) + (random.next() * spread * 0.3);
      ask.price = Math.round(targetPrice * 100) / 100;
      ask.size = Math.max(10, ask.size + Math.floor((random.next() - 0.5) * 200));
    });

    book.bids.sort((a, b) => b.price - a.price);
    book.asks.sort((a, b) => a.price - b.price);
    book.timestamp = Date.now();
  }

  private updateCandle(symbol: string, price: number): void {
    const candles = this.candles.get(symbol) || [];
    const now = Date.now();
    const minute = Math.floor(now / 60000) * 60000;

    if (candles.length === 0 || candles[candles.length - 1].time !== minute) {
      // New candle - open at previous close or current price
      const previousClose = candles.length > 0 ? candles[candles.length - 1].close : price;
      const open = previousClose;
      
      // Add some intra-candle movement for more realistic wicks
      const volatility = price * 0.001; // 0.1% volatility for wicks
      const wickMovement = (random.next() - 0.5) * volatility * 2;
      
      candles.push({
        time: minute,
        open,
        high: Math.max(open, price) + Math.abs(wickMovement) * random.next(),
        low: Math.min(open, price) - Math.abs(wickMovement) * random.next(),
        close: price,
        volume: Math.floor(random.next() * 8000) + 500,
      });
    } else {
      // Update current candle with more realistic price movement
      const candle = candles[candles.length - 1];
      const volatility = price * 0.0005; // Smaller volatility for updates
      const movement = (random.next() - 0.5) * volatility * 2;
      
      candle.high = Math.max(candle.high, price + Math.abs(movement) * random.next());
      candle.low = Math.min(candle.low, price - Math.abs(movement) * random.next());
      candle.close = price;
      candle.volume += Math.floor(random.next() * 200) + 50;
    }

    // Keep only last 1000 candles
    if (candles.length > 1000) {
      candles.shift();
    }

    this.candles.set(symbol, candles);
  }

  getCandles(symbol: string): Candle[] {
    return this.candles.get(symbol) || [];
  }

  getOrderBook(symbol: string): OrderBook | undefined {
    return this.orderBooks.get(symbol);
  }

  stop(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
    }
  }
}

