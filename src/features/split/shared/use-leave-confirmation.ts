import { useState } from "react";

type LeaveAttempt = { repeat: () => void };

export function useLeaveConfirmation() {
  const [attempt, setAttempt] = useState<LeaveAttempt | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  return {
    isLeaving,
    askToLeave: ({ repeat }: LeaveAttempt) => setAttempt({ repeat }),
    leaveSheet: {
      isOpen: attempt !== null,
      onClose: () => setAttempt(null),
      onConfirm: () => {
        setIsLeaving(true);
        setAttempt(null);
        attempt?.repeat();
      },
    },
  };
}

export type LeaveSheetState = ReturnType<typeof useLeaveConfirmation>["leaveSheet"];
