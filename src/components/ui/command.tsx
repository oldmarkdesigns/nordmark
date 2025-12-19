import * as React from "react"
import { Search } from "lucide-react"
import { Input } from "./input"
import { ScrollArea } from "./scroll-area"

interface CommandProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: Array<{ id: string; label: string; value: string }>
  onSelect: (value: string) => void
}

const Command = ({ open, onOpenChange, items, onSelect }: CommandProps) => {
  const [search, setSearch] = React.useState("")
  const filtered = items.filter(item =>
    item.label.toLowerCase().includes(search.toLowerCase())
  )

  if (!open) return null

  return (
    <>
      <div
        className="fixed inset-0 z-[90] bg-black/50"
        onClick={() => onOpenChange(false)}
      />
      <div className="fixed left-[50%] top-[50%] z-[100] w-full max-w-lg translate-x-[-50%] translate-y-[-50%] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg">
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            placeholder="Search instruments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 border-0 focus-visible:ring-0"
            autoFocus
          />
        </div>
        <ScrollArea className="max-h-[300px]">
          <div className="p-1">
            {filtered.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                No instruments found.
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
                  onClick={() => {
                    onSelect(item.value)
                    onOpenChange(false)
                  }}
                >
                  {item.label}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </>
  )
}

export { Command }

