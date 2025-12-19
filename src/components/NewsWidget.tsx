import { useNews } from '../store/useStore';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { formatTime } from '../lib/utils';

export function NewsWidget() {
  const { news } = useNews();

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">News</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full">
          <div className="space-y-2 p-4">
            {news.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No news
              </div>
            ) : (
              news.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-md border hover:bg-accent/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">
                      {formatTime(item.timestamp)}
                    </span>
                    <Badge
                      variant={
                        item.severity === 'critical'
                          ? 'destructive'
                          : item.severity === 'warning'
                          ? 'default'
                          : 'secondary'
                      }
                    >
                      {item.severity}
                    </Badge>
                  </div>
                  <div className="font-medium text-sm mb-1">{item.headline}</div>
                  {item.summary && (
                    <div className="text-xs text-muted-foreground">{item.summary}</div>
                  )}
                  {item.symbol && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {item.symbol}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

