import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "./Card"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-slate-700 text-slate-100 hover:bg-slate-700/80",
        secondary:
          "border-transparent bg-slate-800 text-slate-300 hover:bg-slate-800/80",
        destructive:
          "border-transparent bg-red-900 text-red-100 hover:bg-red-900/80 border border-red-500/30",
        outline: "text-slate-300 border-slate-700",
        critical: "border-transparent bg-red-600 text-white shadow-[0_0_10px_rgba(220,38,38,0.5)] animate-pulse",
        high: "border-transparent bg-orange-600 text-white shadow-[0_0_10px_rgba(234,88,12,0.5)]",
        medium: "border-transparent bg-yellow-600 text-white",
        low: "border-transparent bg-green-600 text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
