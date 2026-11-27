import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
export const initials = (n: string) => n.trim()[0]?.toUpperCase() ?? "?";
export const hue = (n: string) => [...n].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;
