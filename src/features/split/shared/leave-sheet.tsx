import { LogOut } from "lucide-react-native";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import type { LeaveSheetState } from "./use-leave-confirmation";
import { SHARED_MESSAGES as messages } from "./shared.messages";

export type LeaveSheetProps = { sheet: LeaveSheetState; message: string };

export function LeaveSheet({ sheet, message }: LeaveSheetProps) {
  return (
    <ConfirmSheet
      {...sheet}
      icon={LogOut}
      title={messages.leaveTitle}
      accent={messages.leaveAccent}
      message={message}
      confirmLabel={messages.leave}
      cancelLabel={messages.stay}
    />
  );
}
