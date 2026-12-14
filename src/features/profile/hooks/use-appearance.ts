import { useEffect, useState } from "react";
import { useTheme } from "@/theme/use-theme";

export function useAppearance() {
  const { preference, preview, save } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  // A vault lock or sign-out can unmount Profile during a preview.
  useEffect(() => () => preview(null), [preview]);

  const close = () => {
    if (isSaving) return;
    preview(null);
    setIsOpen(false);
  };

  const confirm = async () => {
    if (isSaving) return;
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
    preview,
    isOpen,
    isSaving,
    saveFailed,
    open: () => {
      setSaveFailed(false);
      setIsOpen(true);
    },
    close,
    confirm,
  };
}
