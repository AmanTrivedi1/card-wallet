import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: [
        "space-3xs",
        "space-2xs",
        "space-xs",
        "space-sm",
        "space-md",
        "space-lg",
        "space-xl",
        "space-2xl",
        "space-3xl",
        "space-4xl",
        "space-5xl",
        "screen",
        "card",
        "footer",
        "field-icon",
        "list-end",
        "tab-bar",
        "tab-bar-action",
        "button",
        "input",
        "touch",
        "row",
        "row-compact",
      ],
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
