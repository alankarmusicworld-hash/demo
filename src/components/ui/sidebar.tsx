
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"

type SidebarContext = {
  open: boolean
  setOpen: (open: boolean) => void
  toggleSidebar: () => void
  isCollapsed: boolean
  toggleCollapse: () => void
}

const SidebarContext = React.createContext<SidebarContext | null>(null)

function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }

  return context
}

const SidebarProvider = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(
  (
    { className, style, children, ...props },
    ref
  ) => {
    const [open, setOpen] = React.useState(false)
    const [isCollapsed, setIsCollapsed] = React.useState(false);

    const toggleSidebar = React.useCallback(() => {
        setOpen((prev) => !prev);
    }, [])

    const toggleCollapse = React.useCallback(() => {
        setIsCollapsed((prev) => !prev);
    }, [])

    const contextValue = React.useMemo<SidebarContext>(
      () => ({
        open,
        setOpen,
        toggleSidebar,
        isCollapsed,
        toggleCollapse,
      }),
      [open, setOpen, toggleSidebar, isCollapsed, toggleCollapse]
    )

    return (
      <SidebarContext.Provider value={contextValue}>
        <div
            ref={ref}
            {...props}
        >
            {children}
        </div>
      </SidebarContext.Provider>
    )
  }
)
SidebarProvider.displayName = "SidebarProvider"

const Sidebar = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    side?: "left" | "right"
    title?: string
  }
>(
  (
    {
      side = "left",
      title,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const { open, setOpen, isCollapsed } = useSidebar()
    
    // For mobile
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      return (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side={side} className={cn("flex flex-col p-0 w-[var(--sidebar-w)]", className)}>
            {title && <SheetTitle className="sr-only">{title}</SheetTitle>}
            {children}
          </SheetContent>
        </Sheet>
      )
    }

    // For desktop
    return (
      <aside
        ref={ref}
        id="sidebar"
        className={cn(
            "hidden lg:flex fixed top-0 left-0 z-20 flex-col border-r h-screen transition-[width] duration-300",
            isCollapsed ? "w-20" : "w-[var(--sidebar-w)]",
            className
        )}
        {...props}
      >
       {children}
      </aside>
    )
  }
)
Sidebar.displayName = "Sidebar"

export {
  Sidebar,
  SidebarProvider,
  useSidebar,
}
