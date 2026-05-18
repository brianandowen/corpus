import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(d: string | Date): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toISOString().split("T")[0];
}

export function formatDateDisplay(d: string | Date): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const m = date.getMonth() + 1;
  const day = date.getDate();
  return `${m}/${day}`;
}

export function todayStr(): string {
  return formatDate(new Date());
}
