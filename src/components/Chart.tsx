import { useEffect, useRef, useState } from 'react';
import { 
  createChart, 
  ColorType, 
  CrosshairMode,
  CandlestickSeries,
  HistogramSeries,
  LineSeries,
} from 'lightweight-charts';
import type { IChartApi, ISeriesApi } from 'lightweight-charts';
import { useActiveInstrument, useMarketData } from '../store/useStore';
import { MarketEngine } from '../lib/marketEngine';
import { INSTRUMENTS } from '../lib/marketEngine';
import { calculateVWAP, calculateRSI, formatPrice, getChangeColor, POSITIVE_BG, NEGATIVE_BG, cn, formatNumber } from '../lib/utils';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Eye } from 'lucide-react';

type Timeframe = '1m' | '5m' | '15m' | '1h' | '1d';

export function Chart() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const rsiContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const rsiChartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const vwapSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const priceLineRef = useRef<any>(null);
  const rsiSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const rsiMaSeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const engineRef = useRef<MarketEngine | null>(null);
  const { activeInstrument } = useActiveInstrument();
  const { priceUpdates, orderBooks } = useMarketData();
  const [timeframe, setTimeframe] = useState<Timeframe>('5m');
  const [showVWAP, setShowVWAP] = useState(true);
  const showRSI = true; // Always show RSI to match TradingView layout
  const [showIndicator, setShowIndicator] = useState(true);

  const instrument = INSTRUMENTS.find(i => i.symbol === activeInstrument);
  const currentPrice = priceUpdates.get(activeInstrument)?.last || instrument?.basePrice || 0;
  const priceChange = priceUpdates.get(activeInstrument);
  const change = priceChange ? currentPrice - (instrument?.basePrice || currentPrice) : 0;
  const changePercent = instrument ? (change / instrument.basePrice) * 100 : 0;
  const orderBook = orderBooks.get(activeInstrument);
  const bid = orderBook?.bids[0]?.price || currentPrice;
  const ask = orderBook?.asks[0]?.price || currentPrice;
  const spread = ask - bid;
  
  // Get OHLC from latest candle
  const engine = engineRef.current;
  const latestCandle = engine ? engine.getCandles(activeInstrument).slice(-1)[0] : null;
  const open = latestCandle?.open || currentPrice;
  const high = latestCandle?.high || currentPrice;
  const low = latestCandle?.low || currentPrice;
  const close = latestCandle?.close || currentPrice;
  const volume = priceUpdates.get(activeInstrument)?.volume || 0;

  // Generate static candle data
  const generateStaticCandles = (basePrice: number, count: number = 200) => {
    const candles: Array<{ time: number; open: number; high: number; low: number; close: number; volume: number }> = [];
    const now = Date.now();
    const oneMinute = 60000;
    let currentPrice = basePrice;
    
    for (let i = count; i >= 0; i--) {
      const candleTime = (now - (i * oneMinute)) / 1000;
      const volatility = currentPrice * 0.002;
      const trend = (Math.random() - 0.48) * 0.0005;
      const priceChange = (Math.random() - 0.5) * volatility * 2 + trend * currentPrice;
      
      const open = currentPrice;
      const close = Math.max(0.01, open + priceChange);
      const bodyRange = Math.abs(close - open);
      const wickSize = bodyRange * (0.5 + Math.random() * 1.5);
      const high = Math.max(open, close) + wickSize * Math.random();
      const low = Math.min(open, close) - wickSize * Math.random();
      
      candles.push({
        time: candleTime as any,
        open,
        high: Math.max(high, open, close),
        low: Math.min(low, open, close),
        close,
        volume: Math.floor(Math.random() * 8000) + 500,
      });
      
      currentPrice = close;
    }
    
    return candles;
  };

  useEffect(() => {
    if (!chartContainerRef.current || !rsiContainerRef.current) return;

    const chartHeight = chartContainerRef.current.clientHeight;
    const rsiHeight = 120; // Fixed height for RSI pane
    const mainChartHeight = chartHeight - (showRSI ? rsiHeight : 0);

    // Create main chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'hsl(var(--background))' },
        textColor: 'hsl(var(--foreground))',
        fontSize: 11,
      },
      grid: {
        vertLines: { 
          color: 'hsl(var(--border) / 0.2)',
          style: 0,
          visible: true,
        },
        horzLines: { 
          color: 'hsl(var(--border) / 0.2)',
          style: 0,
          visible: true,
        },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: 'hsl(var(--primary) / 0.6)',
          width: 1,
          style: 1,
          labelBackgroundColor: 'hsl(var(--primary))',
        },
        horzLine: {
          color: 'hsl(var(--primary) / 0.6)',
          width: 1,
          style: 1,
          labelBackgroundColor: 'hsl(var(--primary))',
        },
      },
      rightPriceScale: {
        borderColor: 'hsl(var(--border))',
        scaleMargins: {
          top: 0.15,
          bottom: showRSI ? 0.35 : 0.15,
        },
        visible: true,
        entireTextOnly: false,
        ticksVisible: true,
      },
      leftPriceScale: {
        visible: false,
      },
      timeScale: {
        borderColor: 'hsl(var(--border))',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 12,
        barSpacing: 3,
        fixLeftEdge: false,
        fixRightEdge: false,
        visible: true,
        tickMarkFormatter: (time: any) => {
          const date = new Date(time * 1000);
          const month = date.toLocaleDateString('en-US', { month: 'short' });
          const day = date.getDate();
          const year = date.getFullYear();
          return `${day} ${month} '${year.toString().slice(-2)}`;
        },
      },
      width: chartContainerRef.current.clientWidth,
      height: mainChartHeight,
    });

    chartRef.current = chart;

    // Create RSI chart if enabled
    let rsiChart: IChartApi | null = null;
    if (showRSI) {
      rsiChart = createChart(rsiContainerRef.current, {
        layout: {
          background: { type: ColorType.Solid, color: 'hsl(var(--background))' },
          textColor: 'hsl(var(--foreground))',
          fontSize: 11,
        },
        grid: {
          vertLines: { 
            color: 'hsl(var(--border) / 0.2)',
            style: 0,
            visible: true,
          },
          horzLines: { 
            color: 'hsl(var(--border) / 0.2)',
            style: 0,
            visible: true,
          },
        },
        rightPriceScale: {
          borderColor: 'hsl(var(--border))',
          scaleMargins: {
            top: 0.1,
            bottom: 0.1,
          },
          visible: true,
          entireTextOnly: false,
        },
        leftPriceScale: {
          visible: false,
        },
        timeScale: {
          borderColor: 'hsl(var(--border))',
          timeVisible: true,
          secondsVisible: false,
          rightOffset: 12,
          barSpacing: 3,
          fixLeftEdge: false,
          fixRightEdge: false,
          visible: true,
          tickMarkFormatter: (time: any) => {
            const date = new Date(time * 1000);
            const month = date.toLocaleDateString('en-US', { month: 'short' });
            const day = date.getDate();
            const year = date.getFullYear();
            return `${day} ${month} '${year.toString().slice(-2)}`;
          },
        },
        width: rsiContainerRef.current.clientWidth,
        height: rsiHeight,
      });
      rsiChartRef.current = rsiChart;

      // Sync time scales - only after both charts have data
      let isSyncing = false;
      chart.timeScale().subscribeVisibleTimeRangeChange((timeRange) => {
        if (!isSyncing && timeRange && rsiChart && timeRange.from !== null && timeRange.to !== null) {
          isSyncing = true;
          try {
            rsiChart.timeScale().setVisibleRange(timeRange);
          } catch (e) {
            // Ignore errors during sync
          }
          isSyncing = false;
        }
      });
      rsiChart.timeScale().subscribeVisibleTimeRangeChange((timeRange) => {
        if (!isSyncing && timeRange && timeRange.from !== null && timeRange.to !== null) {
          isSyncing = true;
          try {
            chart.timeScale().setVisibleRange(timeRange);
          } catch (e) {
            // Ignore errors during sync
          }
          isSyncing = false;
        }
      });
    }

    // Create series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderUpColor: '#26a69a',
      borderDownColor: '#ef5350',
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.01,
      },
    });
    candleSeriesRef.current = candleSeries as ISeriesApi<'Candlestick'>;

    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: 'hsl(var(--muted-foreground) / 0.3)',
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: 'volume',
      priceLineVisible: false,
      lastValueVisible: false,
    });
    volumeSeriesRef.current = volumeSeries as ISeriesApi<'Histogram'>;

    const vwapSeries = chart.addSeries(LineSeries, {
      color: '#ff9800',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
      priceFormat: {
        type: 'price',
        precision: 2,
        minMove: 0.01,
      },
    });
    vwapSeriesRef.current = vwapSeries as ISeriesApi<'Line'>;

    chart.priceScale('volume')?.applyOptions({
      scaleMargins: {
        top: 0.85,
        bottom: 0,
      },
    });

    // Add current price line
    const priceLine = candleSeries.createPriceLine({
      price: currentPrice,
      color: '#ffd700',
      lineWidth: 1,
      lineStyle: 2, // Dashed
      axisLabelVisible: true,
      title: '',
    });
    priceLineRef.current = priceLine;

    // Initialize RSI series if enabled
    if (showRSI && rsiChart) {
      const rsiLine = rsiChart.addSeries(LineSeries, {
        color: '#9c27b0',
        lineWidth: 2,
        priceFormat: {
          type: 'price',
          precision: 2,
          minMove: 0.01,
        },
      });
      rsiSeriesRef.current = rsiLine as ISeriesApi<'Line'>;

      const rsiMa = rsiChart.addSeries(LineSeries, {
        color: '#ffc107',
        lineWidth: 1,
        priceFormat: {
          type: 'price',
          precision: 2,
          minMove: 0.01,
        },
      });
      rsiMaSeriesRef.current = rsiMa as ISeriesApi<'Line'>;

      // Add RSI reference lines
      rsiChart.priceScale('right')?.applyOptions({
        visible: true,
      });
    }

    // Generate static candles immediately
    const basePrice = instrument?.basePrice || 100;
    const staticCandles = generateStaticCandles(basePrice, 200);
    const latestPrice = staticCandles[staticCandles.length - 1].close;

    // Set static candle data immediately
    candleSeries.setData(staticCandles.map(c => ({
      time: c.time as any,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    })));

    volumeSeries.setData(staticCandles.map(c => ({
      time: c.time as any,
      value: c.volume,
      color: c.close >= c.open ? '#26a69a80' : '#ef535080',
    })));

    if (showVWAP) {
      const vwap = calculateVWAP(staticCandles);
      vwapSeries.setData(staticCandles.map((c, i) => ({
        time: c.time as any,
        value: vwap[i],
      })));
    }

    // Calculate and set RSI data
    if (showRSI && rsiSeriesRef.current && rsiMaSeriesRef.current) {
      const rsi = calculateRSI(staticCandles);
      const rsiMa = calculateRSI(staticCandles, 9);
      
      if (rsi.length > 0) {
        rsiSeriesRef.current.setData(staticCandles.slice(14).map((c, i) => ({
          time: c.time as any,
          value: rsi[i] || 50,
        })));

        rsiMaSeriesRef.current.setData(staticCandles.slice(14).map((c, i) => ({
          time: c.time as any,
          value: rsiMa[i] || 50,
        })));
      }
    }

    // Add price line immediately
    priceLineRef.current = candleSeries.createPriceLine({
      price: latestPrice,
      color: '#ffd700',
      lineWidth: 1,
      lineStyle: 2, // Dashed
      axisLabelVisible: true,
      title: '',
    });

    // Fit content
    setTimeout(() => {
      try {
        chart.timeScale().fitContent();
        if (rsiChart) {
          rsiChart.timeScale().fitContent();
        }
      } catch (e) {
        // Ignore errors
      }
    }, 100);

    // Initialize market engine for future updates (but don't wait for it)
    const engine = new MarketEngine();
    engineRef.current = engine;

    // Start market updates
    engine.start(({ priceUpdates: updates }) => {
      const update = updates.find(u => u.symbol === activeInstrument);
      if (update && candleSeriesRef.current && engineRef.current) {
        const now = Math.floor(Date.now() / 60000) * 60000;
        const time = (now / 1000) as any;
        
        const currentCandles = engineRef.current.getCandles(activeInstrument);
        const lastCandle = currentCandles[currentCandles.length - 1];
        
        if (lastCandle && lastCandle.time === now) {
          lastCandle.high = Math.max(lastCandle.high, update.last);
          lastCandle.low = Math.min(lastCandle.low, update.last);
          lastCandle.close = update.last;
          candleSeriesRef.current.update({
            time,
            open: lastCandle.open,
            high: lastCandle.high,
            low: lastCandle.low,
            close: lastCandle.close,
          });
        } else {
          candleSeriesRef.current.update({
            time,
            open: update.last,
            high: update.last,
            low: update.last,
            close: update.last,
          });
        }

        // Update price line
        if (priceLineRef.current && candleSeriesRef.current) {
          try {
            candleSeriesRef.current.removePriceLine(priceLineRef.current);
          } catch (e) {
            // Ignore if line doesn't exist
          }
        }
        if (candleSeriesRef.current) {
          try {
            priceLineRef.current = candleSeriesRef.current.createPriceLine({
              price: update.last,
              color: '#ffd700',
              lineWidth: 1,
              lineStyle: 2, // Dashed
              axisLabelVisible: true,
              title: '',
            });
          } catch (e) {
            // Ignore errors
          }
        }

        if (showVWAP) {
          const freshCandles = engineRef.current.getCandles(activeInstrument);
          const vwap = calculateVWAP(freshCandles);
          if (vwap.length > 0 && vwapSeriesRef.current) {
            vwapSeriesRef.current.update({
              time,
              value: vwap[vwap.length - 1],
            });
          }
        }

        // Update RSI
        if (showRSI && rsiSeriesRef.current && rsiMaSeriesRef.current) {
          const freshCandles = engineRef.current.getCandles(activeInstrument);
          const rsi = calculateRSI(freshCandles);
          const rsiMa = calculateRSI(freshCandles, 9);
          
          if (rsi.length > 0) {
            rsiSeriesRef.current.update({
              time,
              value: rsi[rsi.length - 1] || 50,
            });
          }
          if (rsiMa.length > 0) {
            rsiMaSeriesRef.current.update({
              time,
              value: rsiMa[rsiMa.length - 1] || 50,
            });
          }
        }
      }
    });

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        const chartHeight = chartContainerRef.current.clientHeight;
        const rsiHeight = 120;
        const mainChartHeight = chartHeight - (showRSI ? rsiHeight : 0);
        
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: mainChartHeight,
        });
        
        if (rsiChartRef.current && rsiContainerRef.current) {
          rsiChartRef.current.applyOptions({
            width: rsiContainerRef.current.clientWidth,
            height: rsiHeight,
          });
        }
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.stop();
      chart.remove();
      if (rsiChart) rsiChart.remove();
    };
  }, [activeInstrument, showVWAP, showRSI]);

  // Update chart when instrument changes
  useEffect(() => {
    if (!chartRef.current || !candleSeriesRef.current || !volumeSeriesRef.current) return;

    // Generate new static candles for the new instrument
    const basePrice = instrument?.basePrice || 100;
    const staticCandles = generateStaticCandles(basePrice, 200);
    const latestPrice = staticCandles[staticCandles.length - 1].close;
    
    candleSeriesRef.current.setData(staticCandles.map(c => ({
      time: c.time as any,
      open: c.open,
      high: c.high,
      low: c.low,
      close: c.close,
    })));

    volumeSeriesRef.current.setData(staticCandles.map(c => ({
      time: c.time as any,
      value: c.volume,
      color: c.close >= c.open ? '#26a69a80' : '#ef535080',
    })));

    if (showVWAP && vwapSeriesRef.current) {
      const vwap = calculateVWAP(staticCandles);
      vwapSeriesRef.current.setData(staticCandles.map((c, i) => ({
        time: c.time as any,
        value: vwap[i],
      })));
    }

    if (showRSI && rsiSeriesRef.current && rsiMaSeriesRef.current) {
      const rsi = calculateRSI(staticCandles);
      const rsiMa = calculateRSI(staticCandles, 9);
      
      if (rsi.length > 0) {
        rsiSeriesRef.current.setData(staticCandles.slice(14).map((c, i) => ({
          time: c.time as any,
          value: rsi[i] || 50,
        })));

        rsiMaSeriesRef.current.setData(staticCandles.slice(14).map((c, i) => ({
          time: c.time as any,
          value: rsiMa[i] || 50,
        })));
      }
    }

    // Update price line
    if (priceLineRef.current && candleSeriesRef.current) {
      try {
        candleSeriesRef.current.removePriceLine(priceLineRef.current);
      } catch (e) {
        // Ignore
      }
    }
    if (candleSeriesRef.current) {
      try {
        priceLineRef.current = candleSeriesRef.current.createPriceLine({
          price: latestPrice,
          color: '#ffd700',
          lineWidth: 1,
          lineStyle: 2, // Dashed
          axisLabelVisible: true,
          title: '',
        });
      } catch (e) {
        // Ignore
      }
    }

    // Fit content after data is loaded
    setTimeout(() => {
      if (chartRef.current && staticCandles.length > 0) {
        try {
          chartRef.current.timeScale().fitContent();
        } catch (e) {
          // Ignore errors if chart not ready
        }
      }
      if (rsiChartRef.current && staticCandles.length > 14) {
        try {
          rsiChartRef.current.timeScale().fitContent();
        } catch (e) {
          // Ignore errors if chart not ready
        }
      }
    }, 100);
  }, [activeInstrument, showVWAP, showRSI, instrument]);

  // Toggle VWAP visibility
  useEffect(() => {
    if (!vwapSeriesRef.current) return;
    vwapSeriesRef.current.applyOptions({
      visible: showVWAP,
    });
  }, [showVWAP]);

  // Toggle RSI visibility
  useEffect(() => {
    if (!rsiContainerRef.current) return;
    rsiContainerRef.current.style.display = showRSI ? 'block' : 'none';
  }, [showRSI]);

  const timeframes: Timeframe[] = ['1m', '5m', '15m', '1h', '1d'];
  const currentRSI = engineRef.current ? (() => {
    const candles = engineRef.current.getCandles(activeInstrument);
    const rsi = calculateRSI(candles);
    return rsi.length > 0 ? rsi[rsi.length - 1] : 50;
  })() : 50;
  const currentRSIMA = engineRef.current ? (() => {
    const candles = engineRef.current.getCandles(activeInstrument);
    const rsiMa = calculateRSI(candles, 9);
    return rsiMa.length > 0 ? rsiMa[rsiMa.length - 1] : 50;
  })() : 50;

  return (
    <Card className="h-full flex flex-col min-h-0">
      <CardHeader className="pb-2 px-4 pt-3 border-b">
        <div className="space-y-3">
          {/* Top row: Ticker info and timeframe */}
          <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold truncate">{activeInstrument}</span>
                {instrument && (
                  <>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground truncate">{timeframe}</span>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground truncate">NASDAQ</span>
                  </>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1 shrink-0">
              {timeframes.map((tf) => (
                <Button
                  key={tf}
                  variant={timeframe === tf ? 'default' : 'ghost'}
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => setTimeframe(tf)}
                >
                  {tf}
                </Button>
              ))}
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant={showVWAP ? 'default' : 'outline'}
                size="sm"
                className="h-7 px-3 text-xs"
                onClick={() => setShowVWAP(!showVWAP)}
              >
                VWAP
              </Button>
            </div>
          </div>

          {/* Second row: OHLC and Buy/Sell */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs">
              <div>
                <span className="text-muted-foreground">O </span>
                <span className="font-mono">{formatPrice(open, 2)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">H </span>
                <span className="font-mono">{formatPrice(high, 2)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">L </span>
                <span className="font-mono">{formatPrice(low, 2)}</span>
              </div>
              <div>
                <span className="text-muted-foreground">C </span>
                <span className="font-mono">{formatPrice(close, 2)}</span>
              </div>
              <div>
                <span className={cn("font-medium", getChangeColor(change))}>
                  {change >= 0 ? '+' : ''}{formatPrice(change, 2)} ({changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                className={cn("h-8 px-3 text-xs font-semibold", NEGATIVE_BG)}
              >
                SELL {formatPrice(ask, 2)}
              </Button>
              <span className="text-xs text-muted-foreground font-mono">{formatPrice(spread, 2)}</span>
              <Button
                size="sm"
                className={cn("h-8 px-3 text-xs font-semibold", POSITIVE_BG)}
              >
                BUY {formatPrice(bid, 2)}
              </Button>
            </div>
          </div>

          {/* Third row: Volume and indicator */}
          <div className="flex items-center justify-between">
            <div className="text-xs">
              <span className="text-muted-foreground">Vol </span>
              <span className="font-mono">{formatNumber(volume)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className={cn("h-7 px-2 text-xs gap-1", !showIndicator && "opacity-50")}
                onClick={() => setShowIndicator(!showIndicator)}
              >
                <Eye className={cn("h-3.5 w-3.5", !showIndicator && "line-through")} />
                <span>Auto Fib Extension 10</span>
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 min-h-0 overflow-hidden flex flex-col relative">
        <style>{`
          [class*="tradingview"],
          [id*="tradingview"],
          [class*="tv-"],
          [id*="tv-"],
          [class*="watermark"],
          [id*="watermark"] {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
          }
        `}</style>
        <div ref={chartContainerRef} className="flex-1 w-full" style={{ minHeight: '200px' }} />
        {showRSI && (
          <div className="border-t border-border">
            <div className="flex items-center justify-between px-4 py-1 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">RSI 14 close</span>
                <span className="font-mono text-purple-500">{currentRSI.toFixed(2)}</span>
                <span className="font-mono text-yellow-500">{currentRSIMA.toFixed(2)}</span>
              </div>
            </div>
            <div ref={rsiContainerRef} className="w-full" style={{ height: '120px' }} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
