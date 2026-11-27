import * as React from "react";
import { cn } from "@/lib/utils";
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn("flex h-12 w-full rounded-xl border border-white/10 bg-[#071020]/75 px-4 text-base text-ivory shadow-inner shadow-black/20 transition-all placeholder:text-ivory/35 hover:border-gold/30 focus-visible:border-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-50", className)} {...p} />
));
Input.displayName = "Input";
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn("flex min-h-[100px] w-full rounded-xl border border-white/10 bg-[#071020]/75 px-4 py-3 text-base text-ivory shadow-inner shadow-black/20 transition-all placeholder:text-ivory/35 hover:border-gold/30 focus-visible:border-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/30 disabled:cursor-not-allowed disabled:opacity-50", className)} {...p} />
));
Textarea.displayName = "Textarea";
