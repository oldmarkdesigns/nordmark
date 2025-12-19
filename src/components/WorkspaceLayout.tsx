import * as React from 'react';
import { Plus } from 'lucide-react';
import { useUI } from '../store/useStore';
import { LayoutSlot } from './LayoutSlot';
import { Watchlist } from './Watchlist';
import { Chart } from './Chart';
import { OrderBook } from './OrderBook';
import { TimeAndSales } from './TimeAndSales';
import { Orders } from './Orders';
import { Positions } from './Positions';
import { Button } from './ui/button';
import { Card } from './ui/card';
import type { WidgetType } from '../types';

// Calculate layout with guaranteed no overlaps
function calculateLayout(enabledWidgets: Set<WidgetType>): Array<{ id: string; widgetId: WidgetType; position: { row: number; col: number; rowSpan: number; colSpan: number } }> {
  const widgets = Array.from(enabledWidgets);
  if (widgets.length === 0) return [];

  const layout: Array<{ id: string; widgetId: WidgetType; position: { row: number; col: number; rowSpan: number; colSpan: number } }> = [];

  // Use a simpler grid: 20 columns x 14 rows for better control
  const GRID_COLS = 20;
  const GRID_ROWS = 14;

  // Track used grid cells to prevent overlaps
  const usedCells = new Set<string>();
  
  const isCellUsed = (row: number, col: number, rowSpan: number, colSpan: number): boolean => {
    for (let r = row; r < row + rowSpan; r++) {
      for (let c = col; c < col + colSpan; c++) {
        if (usedCells.has(`${r}-${c}`)) return true;
      }
    }
    return false;
  };

  const markCellsUsed = (row: number, col: number, rowSpan: number, colSpan: number) => {
    for (let r = row; r < row + rowSpan; r++) {
      for (let c = col; c < col + colSpan; c++) {
        usedCells.add(`${r}-${c}`);
      }
    }
  };

  // Priority order: chart first, then watchlist, then orderbook/trades, then others
  const priorityOrder: WidgetType[] = ['chart', 'watchlist', 'orderbook', 'trades', 'orders', 'positions', 'messages', 'news'];
  const sortedWidgets = [...widgets].sort((a, b) => {
    const aIdx = priorityOrder.indexOf(a);
    const bIdx = priorityOrder.indexOf(b);
    return (aIdx === -1 ? 999 : aIdx) - (bIdx === -1 ? 999 : bIdx);
  });

  // Place Watchlist first (left column, full height, wider for better spacing)
  const watchlistWidget = sortedWidgets.find(w => w === 'watchlist');
  const watchlistColSpan = 4; // Wider width for watchlist with proper spacing
  if (watchlistWidget) {
    if (!isCellUsed(1, 1, GRID_ROWS, watchlistColSpan)) {
      layout.push({
        id: 'watchlist',
        widgetId: 'watchlist',
        position: { row: 1, col: 1, rowSpan: GRID_ROWS, colSpan: watchlistColSpan }
      });
      markCellsUsed(1, 1, GRID_ROWS, watchlistColSpan);
    }
  }

  // Place Order Book and Time & Sales (right column, full height)
  const rightWidgets = sortedWidgets.filter(w => ['orderbook', 'trades'].includes(w));
  const rightColSpan = 5; // Fixed width for right column
  const rightCol = GRID_COLS - rightColSpan + 1;
  
  if (rightWidgets.length > 0) {
    const heightPerWidget = Math.floor(GRID_ROWS / rightWidgets.length);
    const remainingHeight = GRID_ROWS - (heightPerWidget * rightWidgets.length);
    
    rightWidgets.forEach((widget, idx) => {
      // Last widget gets any remaining height
      const rowSpan = idx === rightWidgets.length - 1 ? heightPerWidget + remainingHeight : heightPerWidget;
      const row = 1 + (idx * heightPerWidget);
      
      if (!isCellUsed(row, rightCol, rowSpan, rightColSpan)) {
        layout.push({
          id: widget,
          widgetId: widget,
          position: { row, col: rightCol, rowSpan, colSpan: rightColSpan }
        });
        markCellsUsed(row, rightCol, rowSpan, rightColSpan);
      }
    });
  }

  // Place Chart (fills space between watchlist and right widgets)
  const chartWidget = sortedWidgets.find(w => w === 'chart');
  if (chartWidget) {
    const chartCol = watchlistWidget ? watchlistColSpan + 1 : 1;
    const chartColSpan = rightWidgets.length > 0 
      ? (rightCol - chartCol) 
      : (GRID_COLS - chartCol + 1);
    
    // Calculate how much vertical space chart can use
    const remainingWidgets = sortedWidgets.filter(w => 
      ['orders', 'positions'].includes(w)
    );
    
    // If there are bottom widgets (orders/positions), reserve space for them
    const bottomRows = remainingWidgets.length > 0 ? 5 : 0;
    const chartRowSpan = remainingWidgets.length > 0 ? (GRID_ROWS - bottomRows) : GRID_ROWS;
    
    if (!isCellUsed(1, chartCol, chartRowSpan, chartColSpan)) {
      layout.push({
        id: 'chart',
        widgetId: 'chart',
        position: { row: 1, col: chartCol, rowSpan: chartRowSpan, colSpan: chartColSpan }
      });
      markCellsUsed(1, chartCol, chartRowSpan, chartColSpan);
    }
  }

  // Place remaining widgets below chart (only orders and positions, fill full width)
  const remainingWidgets = sortedWidgets.filter(w => 
    ['orders', 'positions'].includes(w)
  );

  if (remainingWidgets.length > 0) {
    const chartLayout = layout.find(l => l.widgetId === 'chart');
    // Chart ends at row + rowSpan (grid line after chart), so bottom widgets start there
    const bottomStartRow = chartLayout ? (chartLayout.position.row + chartLayout.position.rowSpan) : 1;
    const availableRows = GRID_ROWS - bottomStartRow + 1;
    
    if (availableRows > 0) {
      // Use the same column span as chart
      const chartCol = chartLayout?.position.col || (watchlistWidget ? watchlistColSpan + 1 : 1);
      const chartColSpan = chartLayout?.position.colSpan || (GRID_COLS - chartCol + 1);
      
      // Orders and Positions split the space evenly below chart
      const rowSpan = availableRows; // Full height for bottom widgets
      
      remainingWidgets.forEach((widget, idx) => {
        const colsPerWidget = Math.floor(chartColSpan / remainingWidgets.length);
        const col = chartCol + (idx * colsPerWidget);
        // Last widget gets remaining columns
        const isLast = idx === remainingWidgets.length - 1;
        const colSpan = isLast 
          ? (chartCol + chartColSpan - col)
          : colsPerWidget;
        
        if (!isCellUsed(bottomStartRow, col, rowSpan, colSpan)) {
          layout.push({
            id: widget,
            widgetId: widget,
            position: { row: bottomStartRow, col, rowSpan, colSpan }
          });
          markCellsUsed(bottomStartRow, col, rowSpan, colSpan);
        }
      });
    }
  }

  return layout;
}

interface WorkspaceLayoutProps {
  onAddWidgetClick: () => void;
}

export function WorkspaceLayout({ onAddWidgetClick }: WorkspaceLayoutProps) {
  const { enabledWidgets, removeWidget } = useUI();
  
  // Calculate layout based on enabled widgets
  const layout = React.useMemo(() => {
    return calculateLayout(enabledWidgets);
  }, [enabledWidgets]);

  const handleHide = (widgetId: WidgetType) => {
    removeWidget(widgetId);
  };

  const renderWidget = (widgetId: WidgetType | null) => {
    if (!widgetId || !enabledWidgets.has(widgetId)) return null;

    switch (widgetId) {
      case 'watchlist':
        return <Watchlist />;
      case 'chart':
        return <Chart />;
      case 'orderbook':
        return <OrderBook />;
      case 'trades':
        return <TimeAndSales />;
      case 'orders':
        return <Orders />;
      case 'positions':
        return <Positions />;
      default:
        return null;
    }
  };

  // Empty state when no widgets are enabled - CHECK THIS FIRST
  const hasNoWidgets = enabledWidgets.size === 0 || layout.length === 0;
  
  if (hasNoWidgets) {
    return (
      <div className="h-full w-full flex items-center justify-center p-8 bg-background">
        <Card className="border-2 border-dashed border-muted-foreground/40 bg-card hover:bg-accent/50 transition-colors w-full max-w-md">
          <Button
            variant="ghost"
            className="h-auto p-8 flex flex-col items-center justify-center gap-4 w-full"
            onClick={onAddWidgetClick}
          >
            <div className="rounded-full border-2 border-dashed border-muted-foreground/40 p-4 bg-background/50">
              <Plus className="h-8 w-8 text-muted-foreground" />
            </div>
            <span className="text-base font-medium text-foreground">Add widget</span>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="h-full w-full grid overflow-hidden" 
      style={{ 
        gridTemplateColumns: 'repeat(20, minmax(0, 1fr))', 
        gridTemplateRows: 'repeat(14, minmax(0, 1fr))', 
        gap: '0.5rem', 
        padding: '0.5rem' 
      }}
    >
      {layout.map((slot) => (
        <LayoutSlot
          key={slot.id}
          id={slot.id}
          label=""
          widgetId={slot.widgetId}
          position={slot.position}
          onDrop={() => {}}
          onRemove={() => handleHide(slot.widgetId)}
        >
          {renderWidget(slot.widgetId)}
        </LayoutSlot>
      ))}
    </div>
  );
}
