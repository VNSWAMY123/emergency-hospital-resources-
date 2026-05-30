import * as React from "react"
import { cn } from "./Card"

interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  indicatorColor?: string;
  showLabel?: boolean;
}

export function ProgressBar({ 
  value, 
  indicatorColor = "bg-blue-500", 
  showLabel = false,
  className,
  ...props 
}: ProgressBarProps) {
  // Ensure value is between 0 and 100
  const safeValue = Math.min(Math.max(value, 0), 100);
  
  return (
    <div className={cn("w-full", className)} {...props}>
      {showLabel && (
        <div className="flex justify-between mb-1 text-xs">
          <span className="text-slate-400">Capacity</span>
          <span className="text-slate-200 font-medium">{safeValue}%</span>
        </div>
      )}
      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
        <div 
          className={cn("h-full transition-all duration-500 ease-out", indicatorColor)} 
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  )
}
