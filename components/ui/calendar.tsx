"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";
export function Calendar({ className, classNames, showOutsideDays = true, ...props }: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker showOutsideDays={showOutsideDays} className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0", month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center", caption_label: "text-sm font-medium",
        nav: "space-x-1 flex items-center", nav_button: cn(buttonVariants({ variant: "outline" }), "h-7 w-7 bg-transparent p-0 opacity-70 hover:opacity-100"),
        nav_button_previous: "absolute left-1", nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1", head_row: "flex", head_cell: "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
        row: "flex w-full mt-2", cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected])]:bg-gold/15 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md",
        day: cn(buttonVariants({ variant: "ghost", size: "icon" }), "h-9 w-9 p-0 font-normal aria-selected:opacity-100"),
        day_range_start: "day-range-start", day_range_end: "day-range-end",
        day_selected: "bg-gold text-navy hover:bg-gold hover:text-navy", day_today: "border border-gold",
        day_outside: "text-muted-foreground opacity-40", day_disabled: "opacity-30", day_range_middle: "aria-selected:bg-gold/15 aria-selected:text-ivory", day_hidden: "invisible", ...classNames }}
      components={{ IconLeft: () => <ChevronLeft className="h-4 w-4" />, IconRight: () => <ChevronRight className="h-4 w-4" /> }}
      {...props} />
  );
}
