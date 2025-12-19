import { useOrders } from '../store/useStore';
import { formatPrice, formatNumber, formatTime, cn } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import type { OrderStatus } from '../types';

const statusColors: Record<OrderStatus, string> = {
  new: 'text-muted-foreground',
  accepted: 'text-blue-500',
  working: 'text-yellow-500',
  filled: 'text-green-500',
  cancelled: 'text-muted-foreground',
  rejected: 'text-red-500',
};

export function Orders() {
  const { orders, cancelOrder } = useOrders();
  const sortedOrders = [...orders].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Orders</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-card border-b border-border">
            <tr>
              <th className="text-left px-3 py-1.5 text-muted-foreground font-medium">ID</th>
              <th className="text-left px-3 py-1.5 text-muted-foreground font-medium">Time</th>
              <th className="text-left px-3 py-1.5 text-muted-foreground font-medium">Symbol</th>
              <th className="text-center px-3 py-1.5 text-muted-foreground font-medium">Side</th>
              <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">Qty</th>
              <th className="text-right px-3 py-1.5 text-muted-foreground font-medium">Price</th>
              <th className="text-center px-3 py-1.5 text-muted-foreground font-medium">Status</th>
              <th className="text-center px-3 py-1.5 text-muted-foreground font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {sortedOrders.map((order) => (
              <tr
                key={order.id}
                className="hover:bg-accent/30 transition-colors"
              >
                <td className="px-3 py-1.5 monospace text-[10px]">{order.id.slice(0, 8)}</td>
                <td className="px-3 py-1.5 text-muted-foreground">{formatTime(order.createdAt)}</td>
                <td className="px-3 py-1.5 font-medium">{order.symbol}</td>
                <td className={cn(
                  'px-3 py-1.5 text-center font-medium',
                  order.side === 'buy' ? 'text-green-500' : 'text-red-500'
                )}>
                  {order.side.toUpperCase()}
                </td>
                <td className="px-3 py-1.5 text-right monospace">
                  {formatNumber(order.quantity)}
                </td>
                <td className="px-3 py-1.5 text-right monospace">
                  {order.price ? formatPrice(order.price, 2) : 'MARKET'}
                </td>
                <td className={cn('px-3 py-1.5 text-center font-medium', statusColors[order.status])}>
                  {order.status.toUpperCase()}
                </td>
                <td className="px-3 py-1.5 text-center">
                  {(order.status === 'new' || order.status === 'accepted' || order.status === 'working') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => cancelOrder(order.id)}
                      className="text-xs text-red-500 hover:text-red-600 h-auto p-1"
                    >
                      Cancel
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {sortedOrders.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-4 text-center text-muted-foreground text-xs">
                  No orders
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

