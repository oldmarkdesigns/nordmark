import { useState, useEffect, useRef } from 'react';
import { Search, Plus, Newspaper, Clock, Settings, BarChart3, Edit, X, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useNews, useUI, useFavorites, useMarketData, useActiveInstrument } from '../store/useStore';
import { INSTRUMENTS } from '../lib/marketEngine';
import { formatPrice, getChangeColor, cn } from '../lib/utils';

interface HeaderProps {
  onOrderClick: () => void;
  onAddWidgetClick: () => void;
  onSearchClick: () => void;
  onNewsClick: () => void;
  onAccountClick: () => void;
}

export function Header({ onOrderClick, onAddWidgetClick, onSearchClick, onNewsClick, onAccountClick }: HeaderProps) {
  const { unreadCount } = useNews();
  const { mode, setMode } = useUI();
  const { favorites } = useFavorites();
  const { priceUpdates } = useMarketData();
  const { activeInstrument, setActiveInstrument } = useActiveInstrument();
  const [time, setTime] = useState(new Date());
  const favoritesScrollRef = useRef<HTMLDivElement>(null);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Update scroll button visibility
  useEffect(() => {
    const container = favoritesScrollRef.current;
    if (!container || favorites.length <= 2) {
      setShowLeftScroll(false);
      setShowRightScroll(false);
      return;
    }

    const updateScrollButtons = () => {
      setShowLeftScroll(container.scrollLeft > 0);
      setShowRightScroll(container.scrollLeft < container.scrollWidth - container.clientWidth - 10);
    };

    updateScrollButtons();
    container.addEventListener('scroll', updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);

    return () => {
      container.removeEventListener('scroll', updateScrollButtons);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [favorites.length]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center gap-4 px-4">
        {/* Ticker Search */}
        <Button
          variant="outline"
          className={cn(
            "relative h-9 w-full justify-start text-sm text-muted-foreground sm:pr-12 md:w-64"
          )}
          onClick={onSearchClick}
        >
          <Search className="mr-2 h-4 w-4" />
          <span className="hidden md:inline-flex">Search instruments...</span>
          <span className="hidden sm:inline-flex md:hidden">Search...</span>
          <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
            <span className="text-xs">⌘</span>K
          </kbd>
        </Button>

        {/* Order Button */}
        <Button
          variant="default"
          size="sm"
          className="gap-2 h-9"
          onClick={onOrderClick}
        >
          <BarChart3 className="h-4 w-4" />
          Order
        </Button>

        {/* Favorites */}
        <div className="flex items-center gap-2">
          {favorites.length === 0 ? (
            <Button
              variant="outline"
              size="sm"
              className="h-9 border-2 border-dashed border-muted-foreground/40"
              onClick={onSearchClick}
            >
              <Star className="h-4 w-4" />
              <span className="text-xs">Add favorite ticker</span>
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              {/* Scrollable favorites container */}
              <div className="relative flex items-center gap-1 max-w-[400px]">
                {/* Left scroll button */}
                {favorites.length > 2 && showLeftScroll && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => {
                      favoritesScrollRef.current?.scrollBy({ left: -200, behavior: 'smooth' });
                    }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                )}
                <div
                  ref={favoritesScrollRef}
                  className="flex items-center gap-2 overflow-x-auto scrollbar-hide scroll-smooth"
                >
                  {favorites.map((symbol) => {
                    const priceUpdate = priceUpdates.get(symbol);
                    const instrument = INSTRUMENTS.find(i => i.symbol === symbol);
                    const currentPrice = priceUpdate?.last || instrument?.basePrice || 0;
                    const changePercent = priceUpdate?.changePercent || 0;
                    const isActive = activeInstrument === symbol;

                    return (
                      <Button
                        key={symbol}
                        variant="outline"
                        size="sm"
                        className={cn(
                          "h-9 gap-1.5 px-2 shrink-0",
                          isActive && "bg-accent text-accent-foreground"
                        )}
                        onClick={() => setActiveInstrument(symbol)}
                      >
                        <span className="text-xs font-medium">{symbol}</span>
                        <span className="text-xs font-mono">{formatPrice(currentPrice, 2)}</span>
                        <span className={cn("text-xs font-mono", getChangeColor(changePercent))}>
                          {changePercent >= 0 ? '+' : ''}{formatPrice(changePercent, 2)}%
                        </span>
                      </Button>
                    );
                  })}
                </div>
                {/* Right scroll button */}
                {favorites.length > 2 && showRightScroll && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    onClick={() => {
                      favoritesScrollRef.current?.scrollBy({ left: 200, behavior: 'smooth' });
                    }}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-9 border-2 border-dashed border-muted-foreground/40 px-2 shrink-0"
                onClick={onSearchClick}
              >
                <Plus className="h-4 w-4" />
                <span className="text-xs">Add</span>
              </Button>
            </div>
          )}
        </div>

        <div className="flex-1" />

        {/* Action Buttons */}

        {mode === 'normal' ? (
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setMode('edit')}
          >
            <Edit className="h-4 w-4" />
            Edit workspace
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setMode('normal')}
          >
            <X className="h-4 w-4" />
            Done
          </Button>
        )}

        <Button
          variant="outline"
          size="sm"
          className="gap-1"
          onClick={onAddWidgetClick}
        >
          <Plus className="h-4 w-4" />
          Add widget
        </Button>

        {/* Clock */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/50">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-mono">{formatTime(time)}</span>
        </div>

        {/* News */}
        <Button
          variant="outline"
          size="icon"
          className="relative h-9 w-9"
          onClick={onNewsClick}
        >
          <Newspaper className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px]"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>

        {/* Settings */}
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9"
          onClick={onAccountClick}
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}

