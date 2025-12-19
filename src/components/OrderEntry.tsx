import { useState, useEffect, useRef } from 'react';
import { useActiveInstrument, useOrders, useMarketData, useMessages, usePositions } from '../store/useStore';
import { INSTRUMENTS } from '../lib/marketEngine';
import { formatPrice } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';

export function OrderEntry() {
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
  }, [orderType, currentPrice]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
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
  }, [orderType, quantity, price]);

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
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Order Entry</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-3 space-y-3">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-xs text-muted-foreground mb-1 block">Instrument</label>
            <select
              value={activeInstrument}
              onChange={(e) => setActiveInstrument(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {INSTRUMENTS.map((inst) => (
                <option key={inst.symbol} value={inst.symbol}>
                  {inst.symbol} - {inst.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-muted-foreground mb-1 block">Account</label>
            <select
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option>ISK – Day Trading</option>
              <option>ISK – Long Term</option>
              <option>USD – Trading</option>
            </select>
          </div>
        </div>

        <div className="flex gap-2">
          {(['limit', 'market', 'stop'] as const).map((type) => (
            <Button
              key={type}
              onClick={() => setOrderType(type)}
              variant={orderType === type ? 'default' : 'outline'}
              size="sm"
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Quantity</label>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="monospace"
              placeholder="100"
            />
          </div>
          {orderType === 'limit' && (
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Price</label>
              <Input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="monospace"
                placeholder={currentPrice.toFixed(2)}
                step="0.01"
              />
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            ref={buyButtonRef}
            onClick={() => handleSubmit('buy')}
            className="flex-1 bg-green-600 hover:bg-green-700"
          >
            Buy (B)
          </Button>
          <Button
            ref={sellButtonRef}
            onClick={() => handleSubmit('sell')}
            className="flex-1 bg-red-600 hover:bg-red-700"
          >
            Sell (S)
          </Button>
        </div>

        <div className="text-xs text-muted-foreground">
          Est. Exposure: {formatPrice(estimatedExposure, 2)} {INSTRUMENTS.find(i => i.symbol === activeInstrument)?.currency || 'SEK'}
        </div>
      </CardContent>
    </Card>
  );
}

