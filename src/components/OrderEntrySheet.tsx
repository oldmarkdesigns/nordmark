import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useActiveInstrument, useOrders, useMarketData, useMessages, usePositions } from '../store/useStore';
import { INSTRUMENTS } from '../lib/marketEngine';
import { formatPrice, POSITIVE_BG, NEGATIVE_BG, POSITIVE_COLOR, NEGATIVE_COLOR, cn } from '../lib/utils';
import { Sheet } from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import { Card, CardContent } from './ui/card';

interface OrderEntrySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function OrderEntrySheet({ open, onOpenChange }: OrderEntrySheetProps) {
  const { activeInstrument, setActiveInstrument } = useActiveInstrument();
  const { addOrder } = useOrders();
  const { priceUpdates, orderBooks } = useMarketData();
  const { addMessage } = useMessages();
  const { addFill } = usePositions();
  const buyButtonRef = useRef<HTMLButtonElement | null>(null);
  const sellButtonRef = useRef<HTMLButtonElement | null>(null);

  const [orderType, setOrderType] = useState<'limit' | 'market' | 'stop'>('limit');
  const [quantity, setQuantity] = useState<string>('100');
  const [price, setPrice] = useState<string>('');
  const [account, setAccount] = useState<string>('ISK – Day Trading');

  const currentPrice = priceUpdates.get(activeInstrument)?.last || 
    INSTRUMENTS.find(i => i.symbol === activeInstrument)?.basePrice || 0;
  const orderBook = orderBooks.get(activeInstrument);
  const bid = orderBook?.bids[0]?.price || currentPrice;
  const ask = orderBook?.asks[0]?.price || currentPrice;

  useEffect(() => {
    if (orderType === 'limit' && !price) {
      setPrice(currentPrice.toFixed(2));
    }
  }, [orderType, currentPrice, price]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === 'b' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        buyButtonRef.current?.focus();
        buyButtonRef.current?.click();
      } else if (e.key === 's' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        sellButtonRef.current?.focus();
        sellButtonRef.current?.click();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [orderType, quantity, price, open]);

  const handleSubmit = (side: 'buy' | 'sell') => {
    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      addMessage({ severity: 'warning', message: 'Invalid quantity' });
      return;
    }

    let orderPrice: number | undefined;
    if (orderType === 'limit') {
      orderPrice = parseFloat(price);
      if (!orderPrice || orderPrice <= 0) {
        addMessage({ severity: 'warning', message: 'Invalid price' });
        return;
      }
    }

    addOrder({
      symbol: activeInstrument,
      side,
      type: orderType,
      quantity: qty,
      price: orderPrice,
    });

    addMessage({
      severity: 'info',
      message: `${side.toUpperCase()} order placed: ${qty} @ ${orderPrice ? formatPrice(orderPrice, 2) : 'MARKET'}`,
    });

    // Simulate immediate fill for market orders
    if (orderType === 'market') {
      setTimeout(() => {
        const fillPrice = side === 'buy' ? ask : bid;
        addFill(activeInstrument, side, qty, fillPrice);
        addMessage({
          severity: 'info',
          message: `Order filled: ${qty} @ ${formatPrice(fillPrice, 2)}`,
        });
      }, 100);
    }
  };

  const estimatedExposure = orderType === 'limit' && price
    ? parseFloat(quantity) * parseFloat(price)
    : parseFloat(quantity) * currentPrice;

  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="left">
      <div className="flex flex-col h-full">
        <div className="px-6 py-4 border-b">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Place Order</h2>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Quick order entry with keyboard shortcuts
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Market Info */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Instrument</label>
                  <select
                    value={activeInstrument}
                    onChange={(e) => setActiveInstrument(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {INSTRUMENTS.map((inst) => (
                      <option key={inst.symbol} value={inst.symbol}>
                        {inst.symbol} - {inst.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-muted-foreground">Bid</span>
                    <div className={cn("text-lg font-mono", POSITIVE_COLOR)}>{formatPrice(bid, 2)}</div>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Ask</span>
                    <div className={cn("text-lg font-mono", NEGATIVE_COLOR)}>{formatPrice(ask, 2)}</div>
                  </div>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Last</span>
                  <div className="text-lg font-mono">{formatPrice(currentPrice, 2)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Type */}
          <div>
            <label className="text-sm font-medium mb-3 block">Order Type</label>
            <div className="flex gap-2">
              {(['limit', 'market', 'stop'] as const).map((type) => (
                <Button
                  key={type}
                  onClick={() => setOrderType(type)}
                  variant={orderType === type ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1"
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Quantity and Price */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Quantity</label>
              <Input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="font-mono text-lg"
                placeholder="100"
              />
            </div>
            {orderType === 'limit' && (
              <div>
                <label className="text-sm font-medium mb-2 block">Price</label>
                <Input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="font-mono text-lg"
                  placeholder={currentPrice.toFixed(2)}
                  step="0.01"
                />
              </div>
            )}
            {orderType === 'stop' && (
              <div>
                <label className="text-sm font-medium mb-2 block">Stop Price</label>
                <Input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="font-mono text-lg"
                  placeholder={currentPrice.toFixed(2)}
                  step="0.01"
                />
              </div>
            )}
          </div>

          {/* Account */}
          <div>
            <label className="text-sm font-medium mb-2 block">Account</label>
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option>ISK – Day Trading</option>
              <option>ISK – Long Term</option>
              <option>USD – Trading</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              ref={buyButtonRef}
              onClick={() => handleSubmit('buy')}
              className={cn("w-full h-12 text-lg font-semibold", POSITIVE_BG)}
            >
              Buy (B)
            </Button>
            <Button
              ref={sellButtonRef}
              onClick={() => handleSubmit('sell')}
              className={cn("w-full h-12 text-lg font-semibold", NEGATIVE_BG)}
            >
              Sell (S)
            </Button>
          </div>

          {/* Estimated Exposure */}
          <div className="pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Est. Exposure</span>
              <span className="text-lg font-mono font-semibold">
                {formatPrice(estimatedExposure, 2)} {INSTRUMENTS.find(i => i.symbol === activeInstrument)?.currency || 'SEK'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

