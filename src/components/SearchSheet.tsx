import { X, Search, Star } from 'lucide-react';
import { Sheet } from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { useActiveInstrument, useFavorites } from '../store/useStore';
import { INSTRUMENTS } from '../lib/marketEngine';
import { useState } from 'react';
import { cn } from '../lib/utils';

interface SearchSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchSheet({ open, onOpenChange }: SearchSheetProps) {
  const { setActiveInstrument } = useActiveInstrument();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredInstruments = INSTRUMENTS.filter(inst =>
    inst.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inst.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (symbol: string) => {
    setActiveInstrument(symbol);
    setSearchQuery('');
    onOpenChange(false);
  };

  const handleToggleFavorite = (e: React.MouseEvent, symbol: string) => {
    e.stopPropagation();
    if (isFavorite(symbol)) {
      removeFavorite(symbol);
    } else {
      addFavorite(symbol);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="left">
      <div className="flex flex-col h-full">
        <div className="px-6 py-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Search Instruments</h2>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by symbol or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="px-4 py-2">
            {filteredInstruments.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No instruments found
              </div>
            ) : (
              <div className="space-y-1">
                {filteredInstruments.map((instrument) => {
                  const favorited = isFavorite(instrument.symbol);
                  return (
                    <div
                      key={instrument.symbol}
                      className="flex items-center gap-2 group"
                    >
                      <Button
                        variant="ghost"
                        className="flex-1 justify-start text-left h-auto py-2 px-3"
                        onClick={() => handleSelect(instrument.symbol)}
                      >
                        <div className="flex flex-col items-start gap-0.5">
                          <span className="text-sm font-medium">{instrument.symbol}</span>
                          <span className="text-xs text-muted-foreground">{instrument.name}</span>
                        </div>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0"
                        onClick={(e) => handleToggleFavorite(e, instrument.symbol)}
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            favorited ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground"
                          )}
                        />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </Sheet>
  );
}

