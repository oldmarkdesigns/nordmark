import { useEffect, useRef } from 'react';
import { useMarketData, useActiveInstrument } from '../store/useStore';
import { formatPrice, formatNumber, formatTime, cn, POSITIVE_COLOR, NEGATIVE_COLOR } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function TimeAndSales() {
  const { trades } = useMarketData();
  const { activeInstrument } = useActiveInstrument();
  const scrollRef = useRef<HTMLDivElement>(null);
  const autoScrollRef = useRef(true);

  const instrumentTrades = trades.get(activeInstrument) || [];

  useEffect(() => {
    if (autoScrollRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [instrumentTrades]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Time & Sales</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <div
          ref={scrollRef}
          className="h-full overflow-y-auto"
          onScroll={() => {
            if (scrollRef.current) {
              const { scrollTop } = scrollRef.current;
              autoScrollRef.current = scrollTop < 10;
            }
          }}
        >
          <div className="text-xs">
            <div className="sticky top-0 bg-card border-b border-border px-2 py-1 grid grid-cols-3 gap-2 text-muted-foreground font-medium">
              <div>Time</div>
              <div className="text-right">Price</div>
              <div className="text-right">Size</div>
            </div>
            <div className="space-y-0">
              {instrumentTrades.map((trade) => (
                <div
                  key={trade.id}
                  className={cn(
                    'px-2 py-0.5 grid grid-cols-3 gap-2 hover:bg-accent/30 transition-colors',
                    trade.side === 'buy' ? POSITIVE_COLOR : NEGATIVE_COLOR
                  )}
                >
                  <div className="text-muted-foreground">{formatTime(trade.timestamp)}</div>
                  <div className="text-right monospace font-medium">
                    {formatPrice(trade.price, 2)}
                  </div>
                  <div className="text-right monospace text-muted-foreground">
                    {formatNumber(trade.size)}
                  </div>
                </div>
              ))}
              {instrumentTrades.length === 0 && (
                <div className="px-2 py-4 text-center text-muted-foreground text-xs">
                  No trades yet
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

