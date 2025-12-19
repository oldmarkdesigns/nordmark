import { X, ArrowLeft } from 'lucide-react';
import { Sheet } from './ui/sheet';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { useNews } from '../store/useStore';
import { useState } from 'react';
import type { NewsItem } from '../types';
import { formatDate } from '../lib/utils';

interface NewsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewsSheet({ open, onOpenChange }: NewsSheetProps) {
  const { news } = useNews();
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);

  // Article detail view
  if (selectedArticle) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange} side="right">
        <div className="flex flex-col h-full">
          <div className="px-6 py-4 border-b">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2"
                onClick={() => setSelectedArticle(null)}
              >
                <ArrowLeft className="h-4 w-4" />
                Back to list
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onOpenChange(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="px-6 py-4">
              <div className="flex items-center justify-between mb-4">
                <Badge variant={selectedArticle.severity === 'critical' ? 'destructive' : selectedArticle.severity === 'warning' ? 'default' : 'secondary'}>
                  {selectedArticle.severity}
                </Badge>
                <div className="text-sm text-muted-foreground">
                  {formatDate(selectedArticle.timestamp)}
                </div>
              </div>
              <h1 className="text-2xl font-bold mb-4">{selectedArticle.headline}</h1>
              {selectedArticle.symbol && (
                <div className="text-sm text-muted-foreground mb-4">
                  Related to: {selectedArticle.symbol}
                </div>
              )}
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-muted-foreground mb-4">{selectedArticle.summary}</p>
                {selectedArticle.content && (
                  <div className="text-sm leading-relaxed space-y-3">
                    {selectedArticle.content.split('\n\n').map((paragraph, idx) => (
                      <p key={idx} className="text-foreground">{paragraph}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </div>
      </Sheet>
    );
  }

  // News list view
  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="right">
      <div className="flex flex-col h-full">
        <div className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">News</h2>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="px-4 py-3">
            {news.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No news
              </div>
            ) : (
              <div className="space-y-3">
                {news.slice(0, 20).map((item) => (
                  <div
                    key={item.id}
                    className="border-b border-border/40 pb-3 last:border-b-0 last:pb-0 cursor-pointer hover:bg-accent/50 rounded-md p-2 -mx-2 transition-colors"
                    onClick={() => setSelectedArticle(item)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.timestamp).toLocaleString('sv-SE')}
                      </span>
                      <Badge variant={item.severity === 'critical' ? 'destructive' : item.severity === 'warning' ? 'default' : 'secondary'}>
                        {item.severity}
                      </Badge>
                    </div>
                    <div className="font-medium text-sm mb-1">{item.headline}</div>
                    {item.summary && (
                      <div className="text-xs text-muted-foreground">
                        {item.summary}
                      </div>
                    )}
                    {item.symbol && (
                      <div className="text-xs text-muted-foreground mt-1">
                        {item.symbol}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </Sheet>
  );
}

