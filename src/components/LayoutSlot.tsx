import * as React from 'react';
import { Eye } from 'lucide-react';
import { useUI } from '../store/useStore';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import type { WidgetType } from '../types';

interface LayoutSlotProps {
  id: string;
  label: string;
  widgetId: WidgetType | null;
  position: { row: number; col: number; rowSpan: number; colSpan: number };
  children?: React.ReactNode;
  onDrop?: (widgetId: WidgetType) => void;
  onRemove?: () => void;
}

export function LayoutSlot({ id: _id, label: _label, widgetId, position, children, onDrop, onRemove }: LayoutSlotProps) {
  const { mode } = useUI();
  const isEditMode = mode === 'edit';
  const isEmpty = !widgetId;

  const gridStyle = {
    gridRow: `${position.row} / span ${position.rowSpan}`,
    gridColumn: `${position.col} / span ${position.colSpan}`,
  };

  return (
    <div
      style={gridStyle}
      className={cn(
        "relative min-h-0 min-w-0",
        isEditMode && "border-2 border-dashed border-muted-foreground/30 rounded-md p-2",
        isEmpty && isEditMode && "bg-muted/20"
      )}
      onDrop={(e) => {
        e.preventDefault();
        const droppedWidget = e.dataTransfer.getData('widget');
        if (droppedWidget && onDrop) {
          onDrop(droppedWidget as WidgetType);
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
      }}
    >
      {isEditMode && !isEmpty && onRemove && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-1 right-1 h-7 px-2 z-10 gap-1.5 text-muted-foreground hover:text-foreground"
          onClick={onRemove}
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="text-xs">Hide</span>
        </Button>
      )}
      <div className="h-full w-full min-h-0 min-w-0 overflow-hidden">{children}</div>
    </div>
  );
}
