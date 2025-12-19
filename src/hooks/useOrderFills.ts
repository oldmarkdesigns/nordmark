import { useEffect, useRef } from 'react';
import { useOrders, usePositions, useMarketData } from '../store/useStore';

export function useOrderFills() {
  const { orders } = useOrders();
  const { addFill } = usePositions();
  const { orderBooks } = useMarketData();
  const processedOrdersRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    orders.forEach((order) => {
      if (
        order.status === 'filled' && 
        order.filledQuantity > 0 && 
        !processedOrdersRef.current.has(order.id)
      ) {
        processedOrdersRef.current.add(order.id);
        const orderBook = orderBooks.get(order.symbol);
        const fillPrice = order.price || (order.side === 'buy' 
          ? orderBook?.asks[0]?.price 
          : orderBook?.bids[0]?.price) || 0;

        if (fillPrice > 0) {
          addFill(order.symbol, order.side, order.filledQuantity, fillPrice);
        }
      }
    });
  }, [orders, orderBooks, addFill]);
}

