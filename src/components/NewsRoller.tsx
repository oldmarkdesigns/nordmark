import { useEffect, useRef, useState } from 'react';
import { useNews, useMarketData } from '../store/useStore';
import { formatTime, getPercentageColor, POSITIVE_COLOR, NEGATIVE_COLOR, cn } from '../lib/utils';

export function NewsRoller() {
  const { news } = useNews();
  const { priceUpdates } = useMarketData();
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [animationKey, setAnimationKey] = useState(0);

  // Create extended news list with index updates for continuous scrolling
  const extendedNews = [...news];
  
  // Add OMX index update if available
  const omxUpdate = priceUpdates.get('OMXS30');
  if (omxUpdate) {
    const change = omxUpdate.changePercent;
    const sign = change >= 0 ? '+' : '';
    extendedNews.push({
      id: `omx-${Date.now()}`,
      headline: `OMX ${sign}${change.toFixed(2)}%`,
      timestamp: Date.now(),
      summary: 'OMX Stockholm 30',
      symbol: 'OMXS30',
      severity: Math.abs(change) > 1 ? 'warning' : 'info',
    });
  }

  // Duplicate news items for seamless loop
  const loopedNews = extendedNews.length > 0 ? [...extendedNews, ...extendedNews, ...extendedNews] : [];

  useEffect(() => {
    if (loopedNews.length === 0 || !contentRef.current) return;

    // Force re-render to update animation when content changes
    setAnimationKey(prev => prev + 1);

    // Calculate animation duration based on content width
    const contentWidth = contentRef.current.scrollWidth;
    const segmentWidth = contentWidth / 3; // Each segment is 1/3 of total (3 copies)
    const scrollSpeed = 30; // pixels per second - smooth and readable
    const duration = segmentWidth / scrollSpeed; // Duration for one segment

    // Update CSS custom property for animation duration
    if (contentRef.current) {
      contentRef.current.style.setProperty('--scroll-duration', `${duration}s`);
    }
  }, [loopedNews.length, extendedNews.length]);

  if (loopedNews.length === 0) {
    // Show placeholder with OMX if no news yet
    const omxUpdate = priceUpdates.get('OMXS30');
    if (omxUpdate) {
      const change = omxUpdate.changePercent;
      const sign = change >= 0 ? '+' : '';
      return (
        <div className="border-b bg-muted/30 h-8 flex items-center overflow-hidden relative" ref={containerRef}>
          <div className="flex items-center gap-6 px-4 whitespace-nowrap">
            <span className="text-xs font-medium">
              OMX <span className={change >= 0 ? POSITIVE_COLOR : NEGATIVE_COLOR}>{sign}{change.toFixed(2)}%</span>
            </span>
          </div>
        </div>
      );
    }
    return null;
  }

  return (
    <div className="border-b bg-muted/30 h-8 flex items-center overflow-hidden relative" ref={containerRef}>
      <style>{`
        @keyframes scroll-news-${animationKey} {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-33.333%);
          }
        }
        .news-scroll-${animationKey} {
          animation: scroll-news-${animationKey} var(--scroll-duration, 60s) linear infinite;
          will-change: transform;
        }
      `}</style>
      <div 
        ref={contentRef}
        className={cn("flex items-center gap-6 px-4 whitespace-nowrap", `news-scroll-${animationKey}`)}
      >
        {loopedNews.map((item, idx) => {
          // Parse headline to find and color percentages
          const headlineParts: Array<{ text: string; isPercentage: boolean }> = [];
          const headline = item.headline;
          const percentageRegex = /([+-]?\d+\.?\d*%)/g;
          let lastIndex = 0;
          let match;

          while ((match = percentageRegex.exec(headline)) !== null) {
            // Add text before percentage
            if (match.index > lastIndex) {
              headlineParts.push({ text: headline.substring(lastIndex, match.index), isPercentage: false });
            }
            // Add colored percentage
            headlineParts.push({ text: match[1], isPercentage: true });
            lastIndex = match.index + match[0].length;
          }
          // Add remaining text
          if (lastIndex < headline.length) {
            headlineParts.push({ text: headline.substring(lastIndex), isPercentage: false });
          }

          // If no percentages found, use original headline
          if (headlineParts.length === 0) {
            headlineParts.push({ text: headline, isPercentage: false });
          }

          return (
            <div key={`${item.id}-${idx}`} className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-muted-foreground">
                {formatTime(item.timestamp)}
              </span>
              <span className={cn(
                "text-xs font-medium",
                item.severity === 'critical' && "text-rose-500",
                item.severity === 'warning' && "text-yellow-500"
              )}>
                {headlineParts.map((part, partIdx) => (
                  <span
                    key={partIdx}
                    className={part.isPercentage ? getPercentageColor(part.text) : ''}
                  >
                    {part.text}
                  </span>
                ))}
              </span>
              {item.symbol && item.symbol !== 'OMXS30' && (
                <span className="text-xs text-muted-foreground">({item.symbol})</span>
              )}
              <span className="text-xs text-muted-foreground">•</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
