import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["2xs", "caption", "md", "display-sm", "display-md", "display-lg"],
      font: ["body", "body-medium", "body-semibold", "display", "display-italic"],
      tracking: ["hero", "display", "label", "card", "card-number"],
      radius: ["xs", "sm", "md", "lg", "xl"],
      shadow: ["card"],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
