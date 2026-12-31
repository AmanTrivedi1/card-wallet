import type { ReactNode } from "react";
import { CardFace } from "./card-face";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { CardPicture } from "./card-picture";
import { formatOrdinal } from "@/utils/date";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { CardDetailRow } from "./card-detail-row";
import { AccentText } from "@/components/ui/accent-text";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import type { PaymentCard } from "@/features/cards/cards.types";
import { findCardDesign } from "@/features/cards/utils/card-design";
import { getCardSubtitle } from "@/features/cards/utils/card-format";
import { Eye, EyeOff, FileUp, Pencil, Trash2 } from "lucide-react-native";
import type { CardDetailsState } from "@/features/cards/hooks/use-card-details";
import { useCardFaceDetails } from "@/features/cards/hooks/use-card-face-details";
import { formatCardNumber, maskCardNumberLong } from "@/features/cards/utils/card-number";
import {
  CARD_COPY_MESSAGES,
  CARD_DETAILS_MESSAGES,
  CARD_TYPE_LABELS,
} from "@/features/cards/cards.messages";

export type CardDetailsViewProps = {
  card: PaymentCard;
  details: CardDetailsState;
  extraSections?: ReactNode;
};

export function CardDetailsView({ card, details, extraSections }: CardDetailsViewProps) {
  const {
    revealed,
    toggleReveal,
    copyDetail,
    copiedField,
    error,
    openEdit,
    openStatementImport,
    isRemoveOpen,
    openRemove,
    closeRemove,
    removeCard,
    isRemoving,
    removeMessage,
  } = details;
  const face = useCardFaceDetails(card);
  const design = findCardDesign(card.design);
  const maskedNumber = maskCardNumberLong(card.lastFour);
  const numberText = revealed ? formatCardNumber(revealed.number) : maskedNumber;
  const reminderText =
    card.dueDay === null
      ? CARD_DETAILS_MESSAGES.notSet
      : card.reminderEnabled
        ? CARD_DETAILS_MESSAGES.reminderOn(card.reminderDaysBefore)
        : CARD_DETAILS_MESSAGES.reminderOff;

  return (
    <Screen>
      <ScreenHeader
        back="/home"
        title={CARD_DETAILS_MESSAGES.titleStart}
        accent={CARD_DETAILS_MESSAGES.titleAccent}
      />

      {design?.isUpright ? (
        <CardPicture
          design={design}
          className="mt-space-md w-1/2 self-center rounded-xl border border-border-strong bg-raised"
        />
      ) : (
        <CardFace
          className="mt-space-md"
          issuerName={card.issuerName}
          subtitle={getCardSubtitle(card.cardName, card.cardType)}
          numberText={numberText}
          nameOnCard={face.nameOnCard}
          expiry={face.expiry}
          network={card.network}
          designId={card.design}
        />
      )}

      <Button
        className="mt-space-md"
        variant="secondary"
        icon={revealed ? EyeOff : Eye}
        title={revealed ? CARD_DETAILS_MESSAGES.hide : CARD_DETAILS_MESSAGES.reveal}
        onPress={toggleReveal}
      />
      {revealed ? (
        <Text className="mt-space-xs text-center type-caption text-muted-foreground">
          {CARD_DETAILS_MESSAGES.revealHint}
        </Text>
      ) : null}

      {error ? <Notice className="mt-space-md" message={error} /> : null}

      <Card variant="flush" className="mt-space-lg">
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
      </Card>
      {copiedField ? (
        <Text
          accessibilityLiveRegion="polite"
          className="mt-space-xs text-center type-caption text-success"
        >
          {CARD_COPY_MESSAGES.copied(CARD_COPY_MESSAGES[copiedField])}
        </Text>
      ) : null}

      <Card variant="flush" className="mt-space-md">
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
      </Card>

      {extraSections}

      <View className="mt-space-xl gap-space-sm pb-space-xs">
        {card.cardType === "credit" ? (
          <Button
            variant="secondary"
            icon={FileUp}
            title={CARD_DETAILS_MESSAGES.importStatement}
            onPress={openStatementImport}
          />
        ) : null}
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
            <AccentText>{CARD_DETAILS_MESSAGES.removeTitleAccent}</AccentText>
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
