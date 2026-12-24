import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const isTypeStyle = () => true;

const twMerge = extendTailwindMerge<"type">({
  extend: {
    classGroups: { type: [{ type: [isTypeStyle] }] },
    conflictingClassGroups: {
      type: ["font-size", "font-family", "font-weight", "leading", "tracking"],
    },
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
        "screen-top",
        "card",
        "footer",
        "field-icon",
        "list-end",
        "tab-bar",
        "tab-bar-action",
        "illustration-width",
        "illustration-height",
        "button",
        "button-xs",
        "button-sm",
        "button-lg",
        "button-side",
        "input",
        "touch",
        "row",
        "row-compact",
        "divider",
        "card-face",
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
