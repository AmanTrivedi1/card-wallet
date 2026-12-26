import { View } from "react-native";
import { BillRow } from "./bill-row";
import { FieldLabel } from "@/components/ui/field-label";
import type { Bill } from "@/features/bills/bill-schedule";
import { BILL_MOVE_DELAY_MS, BILL_MOVE_MS } from "@/theme/motion";
import { CARD_BILLS_MESSAGES } from "@/features/bills/bills.messages";
import { ScreenCaptureGuard } from "@/components/ui/screen-capture-guard";
import Animated, { FadeIn, LayoutAnimationConfig, LinearTransition } from "react-native-reanimated";

const MOVE = LinearTransition.duration(BILL_MOVE_MS).delay(BILL_MOVE_DELAY_MS);
const APPEAR = FadeIn.delay(BILL_MOVE_DELAY_MS + BILL_MOVE_MS);

export type BillListProps = {
  unpaid: Bill[];
  paid: Bill[];
  undoingId: string | null;
  onOpen: (bill: Bill) => void;
  onTogglePaid: (bill: Bill) => void;
};

export function BillList({ unpaid, paid, undoingId, onOpen, onTogglePaid }: BillListProps) {
  const renderRow = (bill: Bill) => (
    <Animated.View key={bill.card.id} layout={MOVE}>
      <BillRow
        bill={bill}
        isNext={!bill.isPaid && bill.daysUntil === unpaid[0]?.daysUntil}
        isUndoing={bill.card.id === undoingId}
        onPress={() => onOpen(bill)}
        onTogglePaid={() => onTogglePaid(bill)}
      />
    </Animated.View>
  );

  const hasAmount = [...unpaid, ...paid].some((bill) => bill.amount);

  // One keyed array, because a row slides only when it stays in the same list.
  return (
    <View className="gap-space-sm">
      {hasAmount ? <ScreenCaptureGuard /> : null}
      <LayoutAnimationConfig skipEntering>
        {[
          unpaid.length > 0 && (
            <Animated.View key="coming-up" entering={APPEAR}>
              <FieldLabel label={CARD_BILLS_MESSAGES.comingUp} />
            </Animated.View>
          ),
          ...unpaid.map(renderRow),
          paid.length > 0 && (
            <Animated.View key="paid" entering={APPEAR} layout={MOVE}>
              <FieldLabel className="mt-space-sm" label={CARD_BILLS_MESSAGES.paid} />
            </Animated.View>
          ),
          ...paid.map(renderRow),
        ]}
      </LayoutAnimationConfig>
    </View>
  );
}
