import { useEffect, useState } from "react";
import { useTheme } from "@/theme/use-theme";
import { normalizeHex } from "@/theme/utils/custom-color";
import type { ThemeAccent, ThemeMode } from "@/theme/theme.types";

export function useAppearance() {
  const { preference, preview, save } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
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
    preview({ mode: preference.mode, accent });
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
      setIsOpen(true);
    },
    close,
    confirm,
  };
}
