import * as React from "react"
import { X } from "lucide-react"
import { cn } from "../../lib/utils"
import { Button } from "./button"

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
  side?: "left" | "right" | "top" | "bottom" | "center"
  showDefaultHeader?: boolean
  title?: string
}

const Sheet = ({ open, onOpenChange, children, side = "right", showDefaultHeader = false, title }: SheetProps) => {
  if (!open) return null

  const sideClasses = {
    right: "inset-y-0 right-0 border-l",
    left: "inset-y-0 left-0 border-r",
    top: "inset-x-0 top-0 border-b",
    bottom: "inset-x-0 bottom-0 border-t",
    center: "left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] max-w-lg w-full sm:w-[90vw] max-h-[90vh] rounded-lg border",
  }

  if (side === "center") {
    return (
      <>
        <div
          className="fixed inset-0 z-[100] bg-black/50"
          onClick={() => onOpenChange(false)}
        />
        <div
          className={cn(
            "fixed z-[100] bg-background shadow-lg transition-transform",
            sideClasses.center
          )}
        >
          <div className="flex h-full flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b px-6 py-4 shrink-0">
              <div>
                {title ? (
                  <h2 className="text-lg font-semibold">{title}</h2>
                ) : (
                  <>
                    <h2 className="text-lg font-semibold">Add Widget</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Customize your workspace
                    </p>
                  </>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onOpenChange(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-hidden">{children}</div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[100] bg-black/50"
        onClick={() => onOpenChange(false)}
      />
      <div
        className={cn(
          "fixed z-[100] w-full sm:w-96 bg-background shadow-lg transition-transform",
          sideClasses[side]
        )}
      >
        <div className="flex h-full flex-col">
          {(showDefaultHeader || title) && (
            <div className="flex items-center justify-between border-b px-6 py-4 shrink-0">
              <div>
                {title ? (
                  <h2 className="text-lg font-semibold">{title}</h2>
                ) : (
                  <>
                    <h2 className="text-lg font-semibold">Add Widget</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Customize your workspace
                    </p>
                  </>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onOpenChange(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
          <div className="flex-1 overflow-hidden">{children}</div>
        </div>
      </div>
    </>
  )
}

export { Sheet }

