import { useEffect, useState } from "react";
import { useTheme } from "@/theme/use-theme";
import { DEFAULT_SIZES } from "@/theme/theme.types";
import { normalizeHex } from "@/theme/utils/custom-color";
import type { SizeControl, SizeStep, ThemeAccent, ThemeMode } from "@/theme/theme.types";

export type AppearanceTab = "colors" | "sizes";

export function useAppearance() {
  const { preference, preview, save } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<AppearanceTab>("colors");
  const [isSaving, setIsSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const [input, setInput] = useState("");
  const invalid = input !== "" && !normalizeHex(input);

  const selectedAccent = preference.customColor ? null : preference.accent;

  const selectMode = (mode: ThemeMode) => {
    preview({ ...preference, mode });
  };

  const selectAccent = (accent: ThemeAccent) => {
    setInput("");
    setSaveFailed(false);
    preview({ ...preference, accent, customColor: undefined });
  };

  const changeColor = (value: string) => {
    if (!value) {
      selectAccent(preference.accent);
      return;
    }
    setInput(value);
    setSaveFailed(false);
    const customColor = normalizeHex(value);
    if (customColor) preview({ ...preference, customColor });
  };

  const sizes = preference.sizes ?? DEFAULT_SIZES;

  const selectSize = (control: SizeControl, step: SizeStep) => {
    setSaveFailed(false);
    preview({ ...preference, sizes: { ...sizes, [control]: step } });
  };

  const resetSizes = () => {
    setSaveFailed(false);
    preview({ ...preference, sizes: undefined });
  };

  // An unfinished color would block Done on the other tab, where nothing explains it.
  const selectTab = (next: AppearanceTab) => {
    if (invalid) setInput(preference.customColor ?? "");
    setTab(next);
  };

  // A vault lock or sign-out can unmount Profile during a preview.
  useEffect(() => () => preview(null), [preview]);

  const close = () => {
    if (isSaving) return;
    preview(null);
    setIsOpen(false);
  };

  const confirm = async () => {
    if (isSaving || invalid) return;
    setIsSaving(true);
    setSaveFailed(false);
    try {
      await save();
      setIsOpen(false);
    } catch {
      setSaveFailed(true);
    } finally {
      setIsSaving(false);
    }
  };

  return {
    preference,
    tab,
    selectTab,
    sizes,
    selectSize,
    resetSizes,
    selectMode,
    selectedAccent,
    selectAccent,
    changeColor,
    input,
    invalid,
    isOpen,
    isSaving,
    saveFailed,
    open: () => {
      setInput(preference.customColor ?? "");
      setSaveFailed(false);
      setTab("colors");
      setIsOpen(true);
    },
    close,
    confirm,
  };
}
