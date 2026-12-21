import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Rare UI's `cn` helper, copied with the components. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
