import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 transition-all duration-150",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow-xs",
        secondary:
          "border-border/60 bg-secondary/80 text-secondary-foreground",
        outline:
          "border-border/80 text-muted-foreground bg-card/60",
        instant:
          "border-success/25 bg-success/10 text-success",
        accent:
          "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 shadow-[0_0_0_1px_rgba(99,102,241,0.08)]",
        warning:
          "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
