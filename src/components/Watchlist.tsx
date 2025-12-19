import { useEffect, useRef } from 'react';
import { useMarketData, useActiveInstrument } from '../store/useStore';
import { INSTRUMENTS } from '../lib/marketEngine';
import { formatPrice, formatNumber, getChangeColor, cn } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';

export function Watchlist() {
  const { priceUpdates } = useMarketData();
  const { activeInstrument, setActiveInstrument } = useActiveInstrument();
  const updateRefs = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    // Track which rows need highlight animation
    const interval = setInterval(() => {
      updateRefs.current.clear();
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Track price updates for animation
  useEffect(() => {
    priceUpdates.forEach((_update, symbol) => {
      updateRefs.current.set(symbol, Date.now());
    });
  }, [priceUpdates]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Watchlist</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0 overflow-hidden">
        <ScrollArea className="h-full">
          <div className="overflow-x-hidden">
            <table className="w-full text-xs table-fixed">
              <colgroup>
                <col className="w-auto" />
                <col className="w-auto" />
                <col className="w-auto" />
                <col className="w-auto" />
              </colgroup>
              <thead className="sticky top-0 bg-card border-b border-border">
                <tr>
                  <th className="text-left px-3 py-1.5 text-muted-foreground font-medium">Symbol</th>
                  <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">Last</th>
                  <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">Change</th>
                  <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">Vol</th>
                </tr>
              </thead>
              <tbody>
                {INSTRUMENTS.map((instrument) => {
                  const priceUpdate = priceUpdates.get(instrument.symbol);
                  const last = priceUpdate?.last || instrument.basePrice;
                  const change = priceUpdate?.change || 0;
                  const changePercent = priceUpdate?.changePercent || 0;
                  const volume = priceUpdate?.volume || 0;
                  const isActive = activeInstrument === instrument.symbol;
                  const hasUpdate = updateRefs.current.has(instrument.symbol);

                  return (
                    <tr
                      key={instrument.symbol}
                      onClick={() => setActiveInstrument(instrument.symbol)}
                      className={cn(
                        'cursor-pointer hover:bg-accent/50 transition-colors',
                        isActive && 'bg-accent',
                        hasUpdate && 'price-update'
                      )}
                    >
                      <td className="px-3 py-1.5 font-medium truncate">{instrument.symbol}</td>
                      <td className="px-3 py-1.5 text-right monospace">{formatPrice(last, 2)}</td>
                      <td className={cn('px-3 py-1.5 text-right monospace', getChangeColor(change))}>
                        {changePercent >= 0 ? '+' : ''}{formatPrice(changePercent, 2)}%
                      </td>
                      <td className="px-3 py-1.5 text-right monospace text-muted-foreground">
                        {formatNumber(volume)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

