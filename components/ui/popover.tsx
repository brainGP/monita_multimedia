"use client";
import * as P from "@radix-ui/react-popover";
import { cn } from "@/lib/utils";
export const Popover = P.Root; export const PopoverTrigger = P.Trigger;
export const PopoverContent = ({ className, align = "start", ...p }: React.ComponentProps<typeof P.Content>) => (
  <P.Portal><P.Content align={align} sideOffset={8} className={cn("z-50 rounded-2xl border border-white/10 bg-[#0b1427]/95 p-1 text-ivory shadow-[0_24px_70px_rgba(0,0,0,.5)] outline-none backdrop-blur-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className)} {...p} /></P.Portal>
);
