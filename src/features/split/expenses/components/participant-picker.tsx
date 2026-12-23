import { useState } from "react";
import { View } from "react-native";
import { ExpenseRow } from "./expense-row";
import { Notice } from "@/components/ui/notice";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import type { Member } from "@/features/split/expenses/expenses.types";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export type ParticipantPickerProps = {
  members: Member[];
  selected: string[];
  onApply: (ids: string[]) => void;
};
export function ParticipantPicker({ members, selected, onApply }: ParticipantPickerProps) {
  const [ids, setIds] = useState(() =>
    members.filter((member) => selected.includes(member.id)).map((member) => member.id),
  );
  function toggle(id: string) {
    setIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }
  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-lg"
      action={{ title: messages.usePeople, disabled: !ids.length, onPress: () => onApply(ids) }}
    >
      <ScreenHeader back="/split" title={messages.split} accent={messages.with} />
      <View className="rounded-xl border border-border bg-card px-card">
        {members.map((member) => (
          <ExpenseRow
            key={member.id}
            title={member.name}
            selected={ids.includes(member.id)}
            onPress={() => toggle(member.id)}
          />
        ))}
      </View>
      {!ids.length && <Notice message={messages.invalidParticipants} />}
    </FormScreen>
  );
}
