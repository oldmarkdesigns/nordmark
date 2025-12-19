import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number, decimals: number = 2): string {
  return price.toFixed(decimals);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('sv-SE').format(num);
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('sv-SE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString('sv-SE');
}

// Appealing green/red colors - more visually pleasing than pure red/green
export const POSITIVE_COLOR = 'text-emerald-500'; // Teal-green, more appealing
export const NEGATIVE_COLOR = 'text-rose-500'; // Soft rose-red, more appealing
export const POSITIVE_BG = 'bg-emerald-600 hover:bg-emerald-700';
export const NEGATIVE_BG = 'bg-rose-600 hover:bg-rose-700';

export function getChangeColor(change: number): string {
  if (change > 0) return POSITIVE_COLOR;
  if (change < 0) return NEGATIVE_COLOR;
  return 'text-muted-foreground';
}

// Parse percentage from text and return color class
export function getPercentageColor(text: string): string {
  // Match patterns like "+2.3%", "-1.5%", "OMX +2.3%", etc.
  const percentageMatch = text.match(/([+-]?\d+\.?\d*)%/);
  if (percentageMatch) {
    const value = parseFloat(percentageMatch[1]);
    if (value > 0) return POSITIVE_COLOR;
    if (value < 0) return NEGATIVE_COLOR;
  }
  return '';
}

export function calculateVWAP(candles: Array<{ close: number; volume: number }>): number[] {
  if (candles.length === 0) return [];
  
  let cumulativeTPV = 0;
  let cumulativeVolume = 0;
  const vwap: number[] = [];

  candles.forEach(candle => {
    const typicalPrice = candle.close;
    cumulativeTPV += typicalPrice * candle.volume;
    cumulativeVolume += candle.volume;
    vwap.push(cumulativeVolume > 0 ? cumulativeTPV / cumulativeVolume : typicalPrice);
  });

  return vwap;
}

// Calculate RSI (Relative Strength Index)
export function calculateRSI(candles: Array<{ close: number }>, period: number = 14): number[] {
  if (candles.length < period + 1) return [];
  
  const rsi: number[] = [];
  const changes: number[] = [];
  
  // Calculate price changes
  for (let i = 1; i < candles.length; i++) {
    changes.push(candles[i].close - candles[i - 1].close);
  }
  
  // Calculate initial average gain and loss
  let avgGain = 0;
  let avgLoss = 0;
  
  for (let i = 0; i < period; i++) {
    if (changes[i] > 0) {
      avgGain += changes[i];
    } else {
      avgLoss += Math.abs(changes[i]);
    }
  }
  
  avgGain /= period;
  avgLoss /= period;
  
  // Calculate RSI for first period
  if (avgLoss === 0) {
    rsi.push(100);
  } else {
    const rs = avgGain / avgLoss;
    rsi.push(100 - (100 / (1 + rs)));
  }
  
  // Calculate RSI for remaining periods using Wilder's smoothing
  for (let i = period; i < changes.length; i++) {
    const change = changes[i];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;
    
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    
    if (avgLoss === 0) {
      rsi.push(100);
    } else {
      const rs = avgGain / avgLoss;
      rsi.push(100 - (100 / (1 + rs)));
    }
  }
  
  return rsi;
}

