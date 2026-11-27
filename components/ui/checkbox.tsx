"use client";
import * as C from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
export const Checkbox = ({ className, ...p }: React.ComponentProps<typeof C.Root>) => (
  <C.Root className={cn("group flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/20 bg-white/[.04] text-navy shadow-sm transition-all hover:border-gold/70 data-[state=checked]:border-gold data-[state=checked]:bg-gradient-to-br data-[state=checked]:from-[#fff0bd] data-[state=checked]:to-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 focus-visible:ring-offset-navy disabled:cursor-not-allowed disabled:opacity-40", className)} {...p}>
    <C.Indicator className="flex items-center justify-center"><Check className="h-3.5 w-3.5 stroke-[3]" /></C.Indicator>
  </C.Root>
);
