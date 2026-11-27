"use client";
import * as P from "@radix-ui/react-progress";
export const Progress = ({ value }: { value: number }) => (
  <P.Root className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/10" value={value}>
    <P.Indicator className="h-full bg-gradient-to-r from-gold to-[#fff1c4] transition-transform duration-1000 ease-out" style={{ transform: `translateX(-${100 - value}%)` }} />
  </P.Root>
);
