import { Plus, Eye, Check } from 'lucide-react';
import { Sheet } from './ui/sheet';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { useUI } from '../store/useStore';
import { cn, NEGATIVE_COLOR } from '../lib/utils';
import type { WidgetType } from '../types';

const WIDGET_DEFINITIONS: Record<WidgetType, { name: string; description: string }> = {
  watchlist: {
    name: 'Watchlist',
    description: 'Market overview with price updates',
  },
  chart: {
    name: 'Chart',
    description: 'TradingView-style candlestick chart with volume',
  },
  orderbook: {
    name: 'Order Book',
    description: 'Level 2 market depth (bids/asks)',
  },
  trades: {
    name: 'Time & Sales',
    description: 'Last 50 trades with color-coded aggressor',
  },
  orders: {
    name: 'Orders',
    description: 'View working, filled, and cancelled orders',
  },
  positions: {
    name: 'Positions & P&L',
    description: 'Open positions with unrealized P&L',
  },
  orderentry: {
    name: 'Order Entry',
    description: 'Place buy/sell orders',
  },
  messages: {
    name: 'Messages',
    description: 'System messages and alerts',
  },
  news: {
    name: 'News',
    description: 'Market news and updates',
  },
};

interface AddWidgetSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddWidgetSheet({ open, onOpenChange }: AddWidgetSheetProps) {
  const { enabledWidgets, addWidget, removeWidget } = useUI();

  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="right" showDefaultHeader={true}>
      <div className="flex flex-col h-full">
        <ScrollArea className="flex-1">
          <div className="px-4 py-3">
            {(Object.keys(WIDGET_DEFINITIONS).filter(w => !['orderentry', 'messages', 'news'].includes(w)) as WidgetType[]).map((widget, index) => {
              const isEnabled = enabledWidgets.has(widget);
              const def = WIDGET_DEFINITIONS[widget];

              return (
                <div key={widget}>
                  <div
                    className={cn(
                      "group relative flex items-center justify-between gap-3 px-3 py-2.5 rounded-md transition-colors",
                      "hover:bg-accent hover:text-accent-foreground",
                      "cursor-pointer"
                    )}
                    onClick={() => {
                      if (isEnabled) {
                        removeWidget(widget);
                      } else {
                        addWidget(widget);
                      }
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium">{def.name}</span>
                        {isEnabled && (
                          <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                            <Check className="h-2.5 w-2.5 mr-0.5" />
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {def.description}
                      </p>
                    </div>
                    <Button
                      variant={isEnabled ? "ghost" : "default"}
                      size="sm"
                      className={cn(
                        "h-7 px-2.5 shrink-0 gap-1",
                        isEnabled && NEGATIVE_COLOR,
                        isEnabled && "hover:bg-rose-500/10"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isEnabled) {
                          removeWidget(widget);
                        } else {
                          addWidget(widget);
                        }
                      }}
                    >
                      {isEnabled ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                  {index < (Object.keys(WIDGET_DEFINITIONS).length - 1) && (
                    <Separator className="my-1" />
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>
    </Sheet>
  );
}

