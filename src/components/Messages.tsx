import { useMessages } from '../store/useStore';
import { formatTime, cn } from '../lib/utils';
import { AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';

const severityIcons = {
  info: Info,
  warning: AlertTriangle,
  critical: AlertCircle,
};

const severityColors = {
  info: 'text-blue-500',
  warning: 'text-yellow-500',
  critical: 'text-red-500',
};

export function Messages() {
  const { messages, clearMessages } = useMessages();

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Alerts & Messages</CardTitle>
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearMessages}
              className="text-xs h-auto py-1"
            >
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full">
          <div className="space-y-1 p-2">
            {messages.map((message) => {
              const Icon = severityIcons[message.severity];
              return (
                <div
                  key={message.id}
                  className="flex items-start gap-2 p-2 rounded hover:bg-accent/30 transition-colors"
                >
                  <Icon className={cn('w-3 h-3 mt-0.5 flex-shrink-0', severityColors[message.severity])} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-muted-foreground monospace">
                        {formatTime(message.timestamp)}
                      </span>
                      <span className={cn('text-xs font-medium', severityColors[message.severity])}>
                        {message.severity.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-foreground mt-0.5">{message.message}</div>
                  </div>
                </div>
              );
            })}
            {messages.length === 0 && (
              <div className="px-2 py-4 text-center text-muted-foreground text-xs">
                No messages
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

