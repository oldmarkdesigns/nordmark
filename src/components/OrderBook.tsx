import { useMarketData, useActiveInstrument } from '../store/useStore';
import { formatPrice, formatNumber, POSITIVE_COLOR, NEGATIVE_COLOR, cn } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function OrderBook() {
  const { orderBooks } = useMarketData();
  const { activeInstrument } = useActiveInstrument();
  const orderBook = orderBooks.get(activeInstrument);

  if (!orderBook) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent>
          <div className="text-muted-foreground text-sm">No order book data</div>
        </CardContent>
      </Card>
    );
  }

  const maxSize = Math.max(
    ...orderBook.bids.map(b => b.size),
    ...orderBook.asks.map(a => a.size),
    1
  );

  const displayAsks = [...orderBook.asks].reverse().slice(0, 10);
  const displayBids = orderBook.bids.slice(0, 10);
  const spread = orderBook.asks[0]?.price - orderBook.bids[0]?.price || 0;
  const midPrice = ((orderBook.asks[0]?.price || 0) + (orderBook.bids[0]?.price || 0)) / 2;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2 px-3 pt-3">
        <CardTitle className="text-sm font-semibold">Order Book</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        <div className="h-full flex flex-col">
          {/* Ask side (top) */}
          <div className="flex-1 overflow-y-auto">
            <div className="text-xs">
              {displayAsks.map((ask, idx) => (
                <div
                  key={`ask-${idx}`}
                  className="relative flex items-center justify-between px-2 py-0.5 hover:bg-accent/20 transition-colors border-b border-border/50"
                >
                  <div className="absolute inset-0 bg-rose-500/10" style={{ width: `${(ask.size / maxSize) * 100}%` }} />
                  <div className="relative flex items-center justify-between w-full">
                    <span className="text-muted-foreground font-mono text-[10px] w-16 text-left">
                      {formatNumber(ask.size)}
                    </span>
                    <span className={cn("font-mono text-xs font-medium", NEGATIVE_COLOR)}>
                      {formatPrice(ask.price, 2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Spread */}
          <div className="px-2 py-1.5 border-y border-border bg-muted/40 shrink-0">
            <div className="flex justify-between items-center mb-0.5">
              <span className="text-muted-foreground text-[10px]">Spread</span>
              <span className="font-mono text-xs font-semibold">
                {formatPrice(spread, 2)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-[10px]">Mid</span>
              <span className="font-mono text-xs font-medium">
                {formatPrice(midPrice, 2)}
              </span>
            </div>
          </div>

          {/* Bid side (bottom) */}
          <div className="flex-1 overflow-y-auto">
            <div className="text-xs">
              {displayBids.map((bid, idx) => (
                <div
                  key={`bid-${idx}`}
                  className="relative flex items-center justify-between px-2 py-0.5 hover:bg-accent/20 transition-colors border-b border-border/50"
                >
                  <div className="absolute inset-0 bg-emerald-500/10" style={{ width: `${(bid.size / maxSize) * 100}%` }} />
                  <div className="relative flex items-center justify-between w-full">
                    <span className="text-muted-foreground font-mono text-[10px] w-16 text-left">
                      {formatNumber(bid.size)}
                    </span>
                    <span className={cn("font-mono text-xs font-medium", POSITIVE_COLOR)}>
                      {formatPrice(bid.price, 2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

