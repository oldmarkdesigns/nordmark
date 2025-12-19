import { useEffect } from 'react';
import { usePositions, useMarketData } from '../store/useStore';
import { formatPrice, formatNumber, cn } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from './ui/card';
import { ScrollArea } from './ui/scroll-area';

export function Positions() {
  const { positions, updatePosition } = usePositions();
  const { priceUpdates } = useMarketData();

  useEffect(() => {
    positions.forEach((position) => {
      const update = priceUpdates.get(position.symbol);
      if (update) {
        updatePosition(position.symbol, update.last);
      }
    });
  }, [priceUpdates, positions, updatePosition]);

  const totalPnl = positions.reduce((sum, p) => sum + p.unrealizedPnl + p.realizedPnl, 0);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Positions & P&L</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-card border-b border-border">
            <tr>
              <th className="text-left px-3 py-1.5 text-muted-foreground font-medium">Symbol</th>
              <th className="text-center px-3 py-1.5 text-muted-foreground font-medium">Side</th>
              <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">Qty</th>
              <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">Avg Price</th>
              <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">Last</th>
              <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">P&L</th>
            </tr>
          </thead>
          <tbody>
            {positions.map((position) => (
              <tr
                key={position.symbol}
                className="hover:bg-accent/30 transition-colors"
              >
                <td className="px-3 py-1.5 font-medium">{position.symbol}</td>
                <td className={cn(
                  'px-3 py-1.5 text-center font-medium',
                  position.side === 'long' ? 'text-green-500' : 'text-red-500'
                )}>
                  {position.side.toUpperCase()}
                </td>
                <td className="px-3 py-1.5 text-right monospace">
                  {formatNumber(position.quantity)}
                </td>
                <td className="px-3 py-1.5 text-right monospace">
                  {formatPrice(position.averagePrice, 2)}
                </td>
                <td className="px-3 py-1.5 text-right monospace">
                  {formatPrice(position.lastPrice, 2)}
                </td>
                <td className={cn(
                  'px-3 py-1.5 text-right monospace font-medium',
                  (position.unrealizedPnl + position.realizedPnl) >= 0 ? 'text-green-500' : 'text-red-500'
                )}>
                  {formatPrice(position.unrealizedPnl + position.realizedPnl, 2)}
                </td>
              </tr>
            ))}
            {positions.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-center text-muted-foreground text-xs">
                  No open positions
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </ScrollArea>
      </CardContent>
      {positions.length > 0 && (
        <CardFooter className="py-2">
          <div className="flex justify-between items-center w-full">
            <span className="text-xs text-muted-foreground">Total P&L:</span>
            <span className={cn(
              'text-sm font-semibold monospace',
              totalPnl >= 0 ? 'text-green-500' : 'text-red-500'
            )}>
              {formatPrice(totalPnl, 2)}
            </span>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}

