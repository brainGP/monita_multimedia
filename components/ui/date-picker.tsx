"use client";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
export function DatePicker({ value, onChange }: { value: string | null; onChange: (iso: string | null) => void }) {
  const d = value ? new Date(value) : undefined;
  return (
    <Popover><PopoverTrigger asChild>
      <Button variant="outline" className="w-full justify-start font-normal"><CalendarIcon className="h-4 w-4" />{d ? format(d, "yyyy.MM.dd") : "Огноо сонгох"}</Button>
    </PopoverTrigger><PopoverContent><Calendar mode="single" selected={d} onSelect={(x) => onChange(x ? format(x, "yyyy-MM-dd") : null)} /></PopoverContent></Popover>
  );
}
