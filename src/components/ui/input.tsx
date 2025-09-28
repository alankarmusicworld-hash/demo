
import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps extends React.ComponentProps<"input"> {
  prefix?: React.ReactNode;
  icon?: React.ReactNode;
  onIconClick?: () => void;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, prefix, icon, onIconClick, ...props }, ref) => {
    const hasPrefix = !!prefix;
    const hasIcon = !!icon;
    return (
      <div className="relative">
        {prefix && (
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="text-muted-foreground sm:text-sm">{prefix}</span>
          </div>
        )}
        <input
          type={type}
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            hasPrefix && "pl-7",
            hasIcon && "pr-10",
            className
          )}
          ref={ref}
          {...props}
        />
        {icon && (
            <button 
                type="button" 
                onClick={onIconClick}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground focus:outline-none"
                aria-label="Toggle password visibility"
                tabIndex={-1}
            >
              {React.cloneElement(icon as React.ReactElement, { className: "h-5 w-5" })}
            </button>
        )}
      </div>
    )
  }
)
Input.displayName = "Input"

export { Input }
