import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-navy disabled:pointer-events-none disabled:opacity-45",
  { variants: {
      variant: { default: "bg-gradient-to-br from-[#fff0bd] via-[#f3d58f] to-gold text-[#2a1d05] shadow-[0_8px_24px_rgba(232,196,119,.18)] hover:brightness-105 hover:shadow-[0_10px_30px_rgba(232,196,119,.28)]",
        outline: "border border-gold/30 bg-white/[.03] text-gold shadow-sm hover:border-gold/60 hover:bg-gold/10", ghost: "text-foreground hover:bg-white/[.07]", destructive: "border border-rose-300/20 bg-gradient-to-br from-[#a83949] to-burgundy text-ivory shadow-lg hover:brightness-110" },
      size: { default: "h-12 px-6", sm: "h-10 px-4", icon: "h-10 w-10" } },
    defaultVariants: { variant: "default", size: "default" } });
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, ...p }, ref) => {
  const C = asChild ? Slot : "button";
  return <C ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...p} />;
});
Button.displayName = "Button";
