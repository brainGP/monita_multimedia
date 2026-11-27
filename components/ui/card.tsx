import { cn } from "@/lib/utils";
export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => <div className={cn("rounded-2xl border border-white/10 bg-gradient-to-br from-white/[.075] to-white/[.025] p-5 shadow-[0_18px_60px_rgba(0,0,0,.28)] backdrop-blur-xl", className)} {...p} />;
export const Badge = ({ className, ...p }: React.HTMLAttributes<HTMLSpanElement>) => <span className={cn("inline-flex items-center rounded-full border border-gold/25 bg-gold/[.07] px-3 py-1 text-xs font-medium text-gold", className)} {...p} />;
