import { useEffect } from "react";
import { PaidMark } from "./paid-mark";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { AccentText } from "@/components/ui/accent-text";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import type { Bill } from "@/features/bills/bill-schedule";
import { getCardLabel } from "@/features/cards/utils/card-format";
import { SAVE_FINISH_MS, SAVE_WAIT_MS, TICK_DRAW_MS } from "@/theme/motion";
import type { PaymentStatus } from "@/features/bills/hooks/use-bill-payment";
import { CARD_BILLS_MESSAGES as messages } from "@/features/bills/bills.messages";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export type PayBillSheetProps = {
  bill: Bill | null;
  isOpen: boolean;
  status: PaymentStatus;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
};

export function PayBillSheet({
  bill,
  isOpen,
  status,
  error,
  onConfirm,
  onClose,
}: PayBillSheetProps) {
  const progress = useSharedValue(0);
  const tick = useSharedValue(0);
  const fillStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: progress.get() }] }));

  useEffect(() => {
    if (status === "asking") {
      progress.set(0);
      tick.set(0);
    } else if (status === "saving") {
      const easing = Easing.out(Easing.exp);
      progress.set(withTiming(0.9, { duration: SAVE_WAIT_MS, easing }));
    } else if (status === "saved") {
      progress.set(withTiming(1, { duration: SAVE_FINISH_MS }));
    } else {
      tick.set(withTiming(1, { duration: TICK_DRAW_MS }));
    }
  }, [status, progress, tick]);

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose}>
      {bill ? (
        <>
          <View className="items-center">
            <PaidMark progress={progress} tick={tick} />
            <Text
              accessibilityRole="header"
              className="mt-space-lg text-center type-title text-foreground"
            >
              {messages.payTitleStart}
              <AccentText>{messages.payTitleAccent}</AccentText>
              {messages.payTitleEnd}
            </Text>
            <Text className="mt-space-sm text-center type-body text-muted-foreground">
              {messages.payBody(getCardLabel(bill.card), bill.amount, bill.card.reminderEnabled)}
            </Text>
          </View>

          <View className="mt-space-2xl gap-space-sm">
            {error ? <Notice message={error} /> : null}
            <Button
              title={status === "paid" ? messages.paid : messages.markPaid}
              accessibilityState={{ busy: status === "saving" || status === "saved" }}
              accessibilityLiveRegion="polite"
              onPress={onConfirm}
              fill={
                <View className="absolute inset-0">
                  <Animated.View style={[{ flex: 1, transformOrigin: "left" }, fillStyle]}>
                    <View className="flex-1 bg-success" />
                  </Animated.View>
                </View>
              }
            />
            <Button
              variant="secondary"
              title={messages.notYet}
              disabled={status !== "asking"}
              onPress={onClose}
            />
          </View>
        </>
      ) : null}
    </BottomSheet>
  );
}
