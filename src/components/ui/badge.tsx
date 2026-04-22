import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        destructive: 'border-transparent bg-destructive text-destructive-foreground',
        outline: 'text-foreground',
        work: 'bg-blue-50 text-blue-700 border-blue-200',
        personal: 'bg-violet-50 text-violet-700 border-violet-200',
        nodeadline: 'bg-amber-50 text-amber-700 border-amber-200',
        stale: 'bg-red-50 text-red-600 border-red-200',
        pinned: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        focus: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
