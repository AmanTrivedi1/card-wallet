import { View } from "react-native";
import { EncryptedNote } from "./encrypted-note";
import { Skeleton } from "@/components/ui/skeleton";
import { CardFaceSkeleton } from "./card-face-skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { CARD_DETAILS_MESSAGES, CARD_FORM_MESSAGES } from "@/features/cards/cards.messages";

const FIELD_ROWS = [
  [CARD_DETAILS_MESSAGES.cardNumber],
  [CARD_DETAILS_MESSAGES.nameOnCard],
  [CARD_DETAILS_MESSAGES.expiry, CARD_DETAILS_MESSAGES.cvv],
];

export function CardFormSkeleton() {
  return (
    <FormScreen
      sensitive
      action={{ title: CARD_FORM_MESSAGES.saveChanges }}
      actionHint={<EncryptedNote />}
    >
      <ScreenHeader
        back="/home"
        title={CARD_FORM_MESSAGES.editTitleStart}
        accent={CARD_FORM_MESSAGES.titleAccent}
      />
      <SkeletonGroup>
        <CardFaceSkeleton className="mt-space-lg" />
        <View className="mt-space-xl gap-space-md">
          {FIELD_ROWS.map((labels) => (
            <View key={labels[0]} className="flex-row gap-space-sm">
              {labels.map((label) => (
                <View key={label} className="flex-1 gap-space-xs">
                  <FieldLabel label={label} />
                  <Skeleton className="h-input" />
                </View>
              ))}
            </View>
          ))}
          <View className="gap-space-xs">
            <FieldLabel label="Card type" />
            <View className="flex-row gap-space-sm">
              <Skeleton className="h-touch flex-1 rounded-lg" />
              <Skeleton className="h-touch flex-1 rounded-lg" />
            </View>
          </View>
          {["Bank", "Card name"].map((label) => (
            <View key={label} className="gap-space-xs">
              <FieldLabel label={label} />
              <Skeleton className="h-input" />
            </View>
          ))}
        </View>
      </SkeletonGroup>
    </FormScreen>
  );
}
