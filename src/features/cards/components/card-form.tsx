import { Text, View } from "react-native";
import { Chip } from "@/components/ui/chip";
import { Controller } from "react-hook-form";
import { CardPreview } from "./card-preview";
import { Input } from "@/components/ui/input";
import { CardColorPicker } from "./card-color-picker";
import { FormField } from "@/components/ui/form-field";
import { FieldLabel } from "@/components/ui/field-label";
import { formatExpiryInput } from "@/features/cards/utils/card-expiry";
import type { CardFormState } from "@/features/cards/hooks/use-card-form";
import { formatCardNumber, keepDigits } from "@/features/cards/utils/card-number";
import {
  BILL_DAY_PRESETS,
  CARD_TYPES,
  REMINDER_DAY_PRESETS,
} from "@/features/cards/cards.constants";
import {
  CARD_FORM_MESSAGES,
  CARD_SCREEN_MESSAGES,
  CARD_TYPE_LABELS,
} from "@/features/cards/cards.messages";

export type CardFormProps = {
  form: CardFormState;
};

export function CardForm({ form }: CardFormProps) {
  const {
    control,
    setFocus,
    preview,
    numberInputMaxLength,
    cvvLength,
    isCredit,
    hasBillDay,
    isBillDaySelected,
    isOtherDaySelected,
    selectBillDay,
    toggleOtherDay,
    isReminderSelected,
    selectReminder,
    isLookingUp,
    markManual,
  } = form;

  return (
    <>
      <CardPreview className="mt-space-lg" {...preview} />

      <View className="mt-space-xl gap-space-md">
        <FormField control={control} name="number" label="Card number">
          {(input) => (
            <Input
              {...input}
              accessibilityLabel="Card number"
              autoComplete="cc-number"
              className="tracking-card-number"
              keyboardType="number-pad"
              maxLength={numberInputMaxLength}
              onChangeText={(value) => input.onChangeText(keepDigits(value))}
              onSubmitEditing={() => setFocus("nameOnCard")}
              placeholder="0000 0000 0000 0000"
              returnKeyType="next"
              submitBehavior="submit"
              textContentType="creditCardNumber"
              value={formatCardNumber(input.value)}
            />
          )}
        </FormField>

        <FormField control={control} name="nameOnCard" label="Name on card">
          {(input) => (
            <Input
              {...input}
              accessibilityLabel="Name on card"
              autoCapitalize="characters"
              autoComplete="cc-name"
              onSubmitEditing={() => setFocus("expiry")}
              placeholder="Name as printed on card"
              returnKeyType="next"
              submitBehavior="submit"
              textContentType="name"
            />
          )}
        </FormField>

        <View className="flex-row gap-space-sm">
          <View className="min-w-0 flex-1">
            <FormField control={control} name="expiry" label="Expiry">
              {(input) => (
                <Input
                  {...input}
                  accessibilityLabel="Expiry date"
                  autoComplete="cc-exp"
                  keyboardType="number-pad"
                  maxLength={5}
                  onChangeText={(value) => input.onChangeText(formatExpiryInput(value))}
                  onSubmitEditing={() => setFocus("cvv")}
                  placeholder="MM / YY"
                  returnKeyType="next"
                  submitBehavior="submit"
                />
              )}
            </FormField>
          </View>
          <View className="min-w-0 flex-1">
            <FormField control={control} name="cvv" label="CVV">
              {(input) => (
                <Input
                  {...input}
                  type="password"
                  accessibilityLabel="CVV"
                  autoComplete="cc-csc"
                  keyboardType="number-pad"
                  maxLength={cvvLength}
                  onChangeText={(value) => input.onChangeText(keepDigits(value))}
                  onSubmitEditing={() => setFocus("issuerName")}
                  placeholder={"•".repeat(cvvLength)}
                  returnKeyType="next"
                  submitBehavior="submit"
                />
              )}
            </FormField>
          </View>
        </View>

        <View className="gap-space-xs">
          <FieldLabel label="Card type" />
          <Controller
            control={control}
            name="cardType"
            render={({ field }) => (
              <View className="flex-row gap-space-sm">
                {CARD_TYPES.map((type) => (
                  <Chip
                    key={type}
                    className="flex-1"
                    label={CARD_TYPE_LABELS[type]}
                    selected={field.value === type}
                    onPress={() => {
                      markManual("cardType");
                      field.onChange(type);
                    }}
                  />
                ))}
              </View>
            )}
          />
        </View>

        <View className="gap-space-xs">
          <FormField control={control} name="issuerName" label="Bank">
            {(input) => (
              <Input
                {...input}
                accessibilityLabel="Bank name"
                onChangeText={(value) => {
                  markManual("issuerName");
                  input.onChangeText(value);
                }}
                autoCapitalize="words"
                autoComplete="off"
                onSubmitEditing={() => setFocus("cardName")}
                placeholder="e.g. Aurum Bank"
                returnKeyType="next"
                submitBehavior="submit"
              />
            )}
          </FormField>
          {isLookingUp ? (
            <Text className="font-body text-caption text-muted-foreground">
              {CARD_SCREEN_MESSAGES.lookingUpBank}
            </Text>
          ) : null}
        </View>

        <FormField control={control} name="cardName" label="Card name">
          {(input) => (
            <Input
              {...input}
              accessibilityLabel="Card name"
              onChangeText={(value) => {
                markManual("cardName");
                input.onChangeText(value);
              }}
              autoCapitalize="words"
              placeholder="e.g. Platinum"
              returnKeyType="done"
            />
          )}
        </FormField>

        <View className="gap-space-xs">
          <FieldLabel label={CARD_SCREEN_MESSAGES.cardColor} />
          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <CardColorPicker value={field.value} onChange={field.onChange} />
            )}
          />
        </View>

        {isCredit ? (
          <View className="gap-space-xs">
            <FieldLabel label="Bill date" hint="day of every month" />
            <View className="flex-row gap-space-xs">
              {BILL_DAY_PRESETS.map((day) => (
                <Chip
                  key={day}
                  className="min-w-0 flex-1 px-space-xs"
                  label={String(day)}
                  selected={isBillDaySelected(day)}
                  onPress={() => selectBillDay(day)}
                />
              ))}
              <Chip
                className="min-w-0 flex-1 px-space-xs"
                label="Other"
                selected={isOtherDaySelected}
                onPress={toggleOtherDay}
              />
            </View>
            {isOtherDaySelected ? (
              <FormField control={control} name="dueDay" label="Other bill day">
                {(input) => (
                  <Input
                    {...input}
                    accessibilityLabel="Other bill day"
                    keyboardType="number-pad"
                    maxLength={2}
                    onChangeText={(value) => input.onChangeText(keepDigits(value))}
                    placeholder="1–31"
                    returnKeyType="done"
                  />
                )}
              </FormField>
            ) : null}
          </View>
        ) : null}

        {isCredit && hasBillDay ? (
          <View className="gap-space-xs">
            <FieldLabel
              label={CARD_FORM_MESSAGES.reminder}
              hint={CARD_FORM_MESSAGES.reminderHint}
            />
            <View className="flex-row gap-space-xs">
              <Chip
                className="min-w-0 flex-1 px-space-xs"
                label={CARD_FORM_MESSAGES.reminderOff}
                selected={isReminderSelected(null)}
                onPress={() => selectReminder(null)}
              />
              {REMINDER_DAY_PRESETS.map((days) => (
                <Chip
                  key={days}
                  className="min-w-0 flex-1 px-space-xs"
                  label={CARD_FORM_MESSAGES.reminderDays(days)}
                  selected={isReminderSelected(days)}
                  onPress={() => selectReminder(days)}
                />
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </>
  );
}
