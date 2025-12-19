export type Instrument = {
  symbol: string;
  name: string;
  basePrice: number;
  currency: string;
};

export type PriceUpdate = {
  symbol: string;
  last: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: number;
};

export type OrderBookLevel = {
  price: number;
  size: number;
};

export type OrderBook = {
  symbol: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  timestamp: number;
};

export type Trade = {
  id: string;
  symbol: string;
  price: number;
  size: number;
  timestamp: number;
  side: 'buy' | 'sell';
};

export type Candle = {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type OrderStatus = 'new' | 'accepted' | 'working' | 'filled' | 'cancelled' | 'rejected';

export type Order = {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  type: 'limit' | 'market' | 'stop';
  quantity: number;
  price?: number;
  status: OrderStatus;
  filledQuantity: number;
  createdAt: number;
  updatedAt: number;
};

export type Position = {
  symbol: string;
  side: 'long' | 'short';
  quantity: number;
  averagePrice: number;
  lastPrice: number;
  unrealizedPnl: number;
  realizedPnl: number;
};

export type Message = {
  id: string;
  timestamp: number;
  severity: 'info' | 'warning' | 'critical';
  message: string;
};

export type LayoutItem = {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
};

export type WidgetType = 
  | 'watchlist'
  | 'chart'
  | 'orderbook'
  | 'trades'
  | 'orderentry'
  | 'orders'
  | 'positions'
  | 'messages'
  | 'news';

export type UIMode = 'normal' | 'add' | 'edit';

export type LayoutSlot = {
  id: string;
  label: string;
  widgetId: WidgetType | null;
  position: { row: number; col: number; rowSpan: number; colSpan: number };
};

export type NewsItem = {
  id: string;
  headline: string;
  timestamp: number;
  summary: string;
  content?: string; // Full article content
  symbol?: string;
  severity: 'info' | 'warning' | 'critical';
};

