import { create } from 'zustand';
import type { PriceUpdate, OrderBook, Trade, Order, Position, Message, LayoutItem, WidgetType, UIMode, NewsItem } from '../types';
import { INSTRUMENTS } from '../lib/marketEngine';

interface MarketDataState {
  priceUpdates: Map<string, PriceUpdate>;
  orderBooks: Map<string, OrderBook>;
  trades: Map<string, Trade[]>;
  updatePrices: (updates: PriceUpdate[]) => void;
  updateOrderBooks: (books: OrderBook[]) => void;
  addTrades: (trades: Trade[]) => void;
}

interface ActiveInstrumentState {
  activeInstrument: string;
  setActiveInstrument: (symbol: string) => void;
}

interface OrdersState {
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'filledQuantity'>) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  cancelOrder: (id: string) => void;
}

interface PositionsState {
  positions: Position[];
  updatePosition: (symbol: string, lastPrice: number) => void;
  addFill: (symbol: string, side: 'buy' | 'sell', quantity: number, price: number) => void;
}

interface MessagesState {
  messages: Message[];
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
}

interface LayoutState {
  layout: LayoutItem[];
  setLayout: (layout: LayoutItem[]) => void;
  resetLayout: () => void;
}

const defaultLayout: LayoutItem[] = [
  { i: 'watchlist', x: 0, y: 0, w: 3, h: 12, minW: 2, minH: 6 },
  { i: 'chart', x: 3, y: 0, w: 9, h: 8, minW: 4, minH: 4 },
  { i: 'orderbook', x: 12, y: 0, w: 4, h: 4, minW: 3, minH: 3 },
  { i: 'trades', x: 12, y: 4, w: 4, h: 4, minW: 3, minH: 3 },
  { i: 'orderentry', x: 3, y: 8, w: 6, h: 2, minW: 4, minH: 2 },
  { i: 'orders', x: 3, y: 10, w: 6, h: 2, minW: 4, minH: 2 },
  { i: 'positions', x: 0, y: 12, w: 3, h: 2, minW: 2, minH: 2 },
  { i: 'messages', x: 12, y: 8, w: 4, h: 6, minW: 3, minH: 3 },
];

export const useMarketData = create<MarketDataState>((set) => ({
  priceUpdates: new Map(),
  orderBooks: new Map(),
  trades: new Map(),
  updatePrices: (updates) => set((state) => {
    const newMap = new Map(state.priceUpdates);
    updates.forEach(update => newMap.set(update.symbol, update));
    return { priceUpdates: newMap };
  }),
  updateOrderBooks: (books) => set((state) => {
    const newMap = new Map(state.orderBooks);
    books.forEach(book => newMap.set(book.symbol, book));
    return { orderBooks: newMap };
  }),
  addTrades: (newTrades) => set((state) => {
    const newMap = new Map(state.trades);
    newTrades.forEach(trade => {
      const existing = newMap.get(trade.symbol) || [];
      existing.unshift(trade);
      if (existing.length > 50) existing.pop();
      newMap.set(trade.symbol, existing);
    });
    return { trades: newMap };
  }),
}));

const getInitialInstrument = () => {
  const stored = localStorage.getItem('active-instrument');
  return stored ? JSON.parse(stored).activeInstrument : INSTRUMENTS[0].symbol;
};

export const useActiveInstrument = create<ActiveInstrumentState>((set) => ({
  activeInstrument: getInitialInstrument(),
  setActiveInstrument: (symbol) => {
    set({ activeInstrument: symbol });
    localStorage.setItem('active-instrument', JSON.stringify({ activeInstrument: symbol }));
  },
}));

export const useOrders = create<OrdersState>((set) => ({
  orders: [],
  addOrder: (orderData) => {
    const order: Order = {
      ...orderData,
      id: `O${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      status: 'new',
      filledQuantity: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    set((state) => ({ orders: [...state.orders, order] }));

    // Simulate order lifecycle
    setTimeout(() => {
      set((state) => ({
        orders: state.orders.map(o =>
          o.id === order.id ? { ...o, status: 'accepted', updatedAt: Date.now() } : o
        ),
      }));
    }, 100);

    setTimeout(() => {
      set((state) => ({
        orders: state.orders.map(o =>
          o.id === order.id ? { ...o, status: 'working', updatedAt: Date.now() } : o
        ),
      }));
    }, 200);

    // Simulate fill or rejection
    setTimeout(() => {
      set((state) => {
        const shouldReject = Math.random() < 0.05; // 5% rejection rate
        const shouldPartial = Math.random() < 0.2; // 20% partial fill

        return {
          orders: state.orders.map(o => {
            if (o.id !== order.id) return o;

            if (shouldReject) {
              return { ...o, status: 'rejected', updatedAt: Date.now() };
            }

            if (shouldPartial && o.type === 'limit') {
              const fillQty = Math.floor(o.quantity * 0.6);
              return {
                ...o,
                filledQuantity: fillQty,
                updatedAt: Date.now(),
              };
            }

            return {
              ...o,
              status: 'filled',
              filledQuantity: o.quantity,
              updatedAt: Date.now(),
            };
          }),
        };
      });
    }, 1000 + Math.random() * 2000);
  },
  updateOrder: (id, updates) => set((state) => ({
    orders: state.orders.map(o => o.id === id ? { ...o, ...updates, updatedAt: Date.now() } : o),
  })),
  cancelOrder: (id) => set((state) => ({
    orders: state.orders.map(o =>
      o.id === id ? { ...o, status: 'cancelled', updatedAt: Date.now() } : o
    ),
  })),
}));

export const usePositions = create<PositionsState>((set) => ({
  positions: [],
  updatePosition: (symbol, lastPrice) => set((state) => ({
    positions: state.positions.map(p => {
      if (p.symbol !== symbol) return p;
      const pnl = p.side === 'long'
        ? (lastPrice - p.averagePrice) * p.quantity
        : (p.averagePrice - lastPrice) * p.quantity;
      return { ...p, lastPrice, unrealizedPnl: pnl };
    }),
  })),
  addFill: (symbol, side, quantity, price) => set((state) => {
    const existing = state.positions.find(p => p.symbol === symbol);
    
    if (!existing) {
      return {
        positions: [...state.positions, {
          symbol,
          side: side === 'buy' ? 'long' : 'short',
          quantity,
          averagePrice: price,
          lastPrice: price,
          unrealizedPnl: 0,
          realizedPnl: 0,
        }],
      };
    }

    // Update existing position
    const newQuantity = existing.side === (side === 'buy' ? 'long' : 'short')
      ? existing.quantity + quantity
      : existing.quantity - quantity;

    if (newQuantity <= 0) {
      // Position closed
      return {
        positions: state.positions.filter(p => p.symbol !== symbol),
      };
    }

    const newAvgPrice = existing.side === (side === 'buy' ? 'long' : 'short')
      ? (existing.averagePrice * existing.quantity + price * quantity) / (existing.quantity + quantity)
      : existing.averagePrice;

    return {
      positions: state.positions.map(p =>
        p.symbol === symbol
          ? { ...p, quantity: newQuantity, averagePrice: newAvgPrice, lastPrice: price }
          : p
      ),
    };
  }),
}));

export const useMessages = create<MessagesState>((set) => ({
  messages: [],
  addMessage: (message) => set((state) => ({
    messages: [
      {
        ...message,
        id: `M${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: Date.now(),
      },
      ...state.messages,
    ].slice(0, 100), // Keep last 100 messages
  })),
  clearMessages: () => set({ messages: [] }),
}));

const getInitialLayout = (): LayoutItem[] => {
  const stored = localStorage.getItem('layout-config');
  return stored ? JSON.parse(stored).layout : defaultLayout;
};

export const useLayout = create<LayoutState>((set) => ({
  layout: getInitialLayout(),
  setLayout: (layout) => {
    set({ layout });
    localStorage.setItem('layout-config', JSON.stringify({ layout }));
  },
  resetLayout: () => {
    set({ layout: defaultLayout });
    localStorage.setItem('layout-config', JSON.stringify({ layout: defaultLayout }));
  },
}));

interface UIState {
  mode: UIMode;
  setMode: (mode: UIMode) => void;
  enabledWidgets: Set<WidgetType>;
  toggleWidget: (widget: WidgetType) => void;
  addWidget: (widget: WidgetType) => void;
  removeWidget: (widget: WidgetType) => void;
}

const getInitialWidgets = (): Set<WidgetType> => {
  const stored = localStorage.getItem('enabled-widgets');
  if (stored) {
    try {
      return new Set(JSON.parse(stored));
    } catch {
      return new Set(['watchlist', 'chart', 'orderbook', 'trades', 'orders', 'positions']);
    }
  }
  return new Set(['watchlist', 'chart', 'orderbook', 'trades', 'orders', 'positions']);
};

export const useUI = create<UIState>((set) => ({
  mode: 'normal',
  enabledWidgets: getInitialWidgets(),
  setMode: (mode) => set({ mode }),
  toggleWidget: (widget) => set((state) => {
    const newSet = new Set(state.enabledWidgets);
    if (newSet.has(widget)) {
      newSet.delete(widget);
    } else {
      newSet.add(widget);
    }
    localStorage.setItem('enabled-widgets', JSON.stringify([...newSet]));
    return { enabledWidgets: newSet };
  }),
  addWidget: (widget) => set((state) => {
    const newSet = new Set(state.enabledWidgets);
    newSet.add(widget);
    localStorage.setItem('enabled-widgets', JSON.stringify([...newSet]));
    return { enabledWidgets: newSet };
  }),
  removeWidget: (widget) => set((state) => {
    const newSet = new Set(state.enabledWidgets);
    newSet.delete(widget);
    localStorage.setItem('enabled-widgets', JSON.stringify([...newSet]));
    return { enabledWidgets: newSet };
  }),
}));

interface NewsState {
  news: NewsItem[];
  unreadCount: number;
  addNews: (news: Omit<NewsItem, 'id' | 'timestamp'>) => void;
  markAsRead: (_id: string) => void;
  clearNews: () => void;
}

export const useNews = create<NewsState>((set) => ({
  news: [],
  unreadCount: 0,
  addNews: (newsItem) => set((state) => {
    // If timestamp is provided in newsItem, use it; otherwise use current time
    const news: NewsItem = {
      ...newsItem,
      id: `N${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: (newsItem as any).timestamp || Date.now(),
    };
    return {
      news: [news, ...state.news].slice(0, 50),
      unreadCount: state.unreadCount + 1,
    };
  }),
  markAsRead: (_id) => set((state) => ({
    unreadCount: Math.max(0, state.unreadCount - 1),
  })),
  clearNews: () => set({ news: [], unreadCount: 0 }),
}));

interface FavoritesState {
  favorites: string[];
  addFavorite: (symbol: string) => void;
  removeFavorite: (symbol: string) => void;
  isFavorite: (symbol: string) => boolean;
}

const getInitialFavorites = (): string[] => {
  const stored = localStorage.getItem('favorites');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }
  return [];
};

export const useFavorites = create<FavoritesState>((set, get) => ({
  favorites: getInitialFavorites(),
  addFavorite: (symbol) => set((state) => {
    if (state.favorites.includes(symbol)) return state;
    const newFavorites = [...state.favorites, symbol];
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
    return { favorites: newFavorites };
  }),
  removeFavorite: (symbol) => set((state) => {
    const newFavorites = state.favorites.filter(s => s !== symbol);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
    return { favorites: newFavorites };
  }),
  isFavorite: (symbol) => get().favorites.includes(symbol),
}));

