import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react-native";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import {
  CARD_COPY_MESSAGES,
  CARD_DETAILS_MESSAGES,
  CARD_TYPE_LABELS,
  getCardSubtitle,
} from "@/features/cards/cards.messages";
import type { PaymentCard } from "@/features/cards/cards.types";
import { formatCardNumber, formatOrdinal, maskCardNumberLong } from "@/features/cards/cards.utils";
import { CardDetailRow } from "@/features/cards/components/card-detail-row";
import { CardFace } from "@/features/cards/components/card-face";
import type { CardDetailsState } from "@/features/cards/hooks/use-card-details";
import { useCardFaceDetails } from "@/features/cards/hooks/use-card-face-details";

export type CardDetailsViewProps = {
  card: PaymentCard;
  details: CardDetailsState;
};

/** Card details layout (design 10): card face, reveal, copy rows, bill info, edit and remove. */
export function CardDetailsView({ card, details }: CardDetailsViewProps) {
  const {
    revealed,
    toggleReveal,
    copyDetail,
    copiedField,
    error,
    openEdit,
    isRemoveOpen,
    openRemove,
    closeRemove,
    removeCard,
    isRemoving,
    removeMessage,
  } = details;
  const face = useCardFaceDetails(card);
  const maskedNumber = maskCardNumberLong(card.lastFour);
  const numberText = revealed ? formatCardNumber(revealed.number) : maskedNumber;
  const reminderText =
    card.dueDay === null
      ? CARD_DETAILS_MESSAGES.notSet
      : card.reminderEnabled
        ? CARD_DETAILS_MESSAGES.reminderOn(card.reminderDaysBefore)
        : CARD_DETAILS_MESSAGES.reminderOff;

  return (
    <Screen contentClassName="pt-6">
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/home" />
        <Text className="flex-1 font-display text-display-md tracking-display text-foreground">
          {CARD_DETAILS_MESSAGES.titleStart}
          <Text className="font-display-italic text-accent">
            {CARD_DETAILS_MESSAGES.titleAccent}
          </Text>
        </Text>
      </View>

      <CardFace
        className="mt-5"
        issuerName={card.issuerName}
        subtitle={getCardSubtitle(card.cardName, card.cardType)}
        numberText={numberText}
        nameOnCard={face.nameOnCard}
        expiry={face.expiry}
        network={card.network}
        color={card.color}
      />

      <Button
        className="mt-4"
        variant="secondary"
        icon={revealed ? EyeOff : Eye}
        title={revealed ? CARD_DETAILS_MESSAGES.hide : CARD_DETAILS_MESSAGES.reveal}
        onPress={toggleReveal}
      />
      {revealed ? (
        <Text className="mt-2 text-center font-body text-caption text-muted-foreground">
          {CARD_DETAILS_MESSAGES.revealHint}
        </Text>
      ) : null}

      {error ? <Notice className="mt-4" message={error} /> : null}

      <View className="mt-5 rounded-xl border border-border bg-card">
        <CardDetailRow
          hasDivider={false}
          isNumeric
          label={CARD_DETAILS_MESSAGES.cardNumber}
          value={numberText}
          copyLabel={CARD_COPY_MESSAGES.copyAction(CARD_COPY_MESSAGES.number, card.lastFour)}
          isCopied={copiedField === "number"}
          onCopy={() => copyDetail(card, "number")}
        />
        <CardDetailRow
          isNumeric
          label={CARD_DETAILS_MESSAGES.cvv}
          value={revealed ? revealed.cvv : CARD_DETAILS_MESSAGES.hidden}
          copyLabel={CARD_COPY_MESSAGES.copyAction(CARD_COPY_MESSAGES.cvv, card.lastFour)}
          isCopied={copiedField === "cvv"}
          onCopy={() => copyDetail(card, "cvv")}
        />
        <CardDetailRow
          label={CARD_DETAILS_MESSAGES.expiry}
          value={face.expiry ?? CARD_DETAILS_MESSAGES.hidden}
          copyLabel={CARD_COPY_MESSAGES.copyAction(CARD_COPY_MESSAGES.expiry, card.lastFour)}
          isCopied={copiedField === "expiry"}
          onCopy={() => copyDetail(card, "expiry")}
        />
        <CardDetailRow
          label={CARD_DETAILS_MESSAGES.nameOnCard}
          value={face.nameOnCard || CARD_DETAILS_MESSAGES.notSet}
        />
      </View>
      {copiedField ? (
        <Text
          accessibilityLiveRegion="polite"
          className="mt-2 text-center font-body text-caption text-success"
        >
          {CARD_COPY_MESSAGES.copied(CARD_COPY_MESSAGES[copiedField])}
        </Text>
      ) : null}

      <View className="mt-4 rounded-xl border border-border bg-card">
        <CardDetailRow
          hasDivider={false}
          label={CARD_DETAILS_MESSAGES.cardType}
          value={CARD_TYPE_LABELS[card.cardType]}
        />
        {card.cardType === "credit" ? (
          <>
            <CardDetailRow
              label={CARD_DETAILS_MESSAGES.billDate}
              value={
                card.dueDay === null
                  ? CARD_DETAILS_MESSAGES.notSet
                  : CARD_DETAILS_MESSAGES.dueDay(formatOrdinal(card.dueDay))
              }
            />
            <CardDetailRow label={CARD_DETAILS_MESSAGES.reminder} value={reminderText} />
          </>
        ) : null}
      </View>

      <View className="mt-6 gap-3 pb-2">
        <Button
          variant="secondary"
          icon={Pencil}
          title={CARD_DETAILS_MESSAGES.editCard}
          onPress={openEdit}
        />
        <Button
          variant="destructive"
          icon={Trash2}
          title={CARD_DETAILS_MESSAGES.removeCard}
          onPress={openRemove}
        />
      </View>

      <ConfirmSheet
        isOpen={isRemoveOpen}
        onClose={closeRemove}
        onConfirm={removeCard}
        icon={Trash2}
        title={
          <>
            {CARD_DETAILS_MESSAGES.removeTitleStart}
            <Text className="font-display-italic text-accent">
              {CARD_DETAILS_MESSAGES.removeTitleAccent}
            </Text>
            {CARD_DETAILS_MESSAGES.removeTitleEnd}
          </>
        }
        message={removeMessage}
        confirmLabel={CARD_DETAILS_MESSAGES.removeConfirm}
        cancelLabel={CARD_DETAILS_MESSAGES.cancel}
        isConfirming={isRemoving}
      />
    </Screen>
  );
}
