import { Lock } from "lucide-react-native";
import { Controller } from "react-hook-form";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { FieldLabel } from "@/components/ui/field-label";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { ScreenActions } from "@/components/ui/screen-actions";
import { BILL_DAY_PRESETS, CARD_TYPES } from "@/features/cards/cards.constants";
import { CARD_SCREEN_MESSAGES, CARD_TYPE_LABELS } from "@/features/cards/cards.messages";
import { formatCardNumber, formatExpiryInput, keepDigits } from "@/features/cards/cards.utils";
import { CardColorPicker } from "@/features/cards/components/card-color-picker";
import { CardPreview } from "@/features/cards/components/card-preview";
import { useAddCardForm } from "@/features/cards/hooks/use-add-card-form";
import { COLORS } from "@/lib/theme";

export default function AddCardScreen() {
  const {
    control,
    setFocus,
    preview,
    numberInputMaxLength,
    cvvLength,
    isCredit,
    isBillDaySelected,
    isOtherDaySelected,
    selectBillDay,
    toggleOtherDay,
    isLookingUp,
    submit,
    submitError,
    isSubmitting,
  } = useAddCardForm();

  return (
    <FormScreen contentClassName="pt-6">
      <View className="flex-row items-center gap-3">
        <BackButton fallback="/home" />
        <Text className="flex-1 font-display text-display-md tracking-display text-foreground">
          add a <Text className="font-display-italic text-accent">card</Text>
        </Text>
        {/* Space for the design's scan button (camera scanning comes in Phase 5). */}
        <View className="size-12" />
      </View>

      <CardPreview className="mt-5" {...preview} />

      <View className="mt-6 gap-4">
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

        <View className="flex-row gap-3">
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

        <View className="gap-2">
          <FieldLabel label="Card type" />
          <Controller
            control={control}
            name="cardType"
            render={({ field }) => (
              <View className="flex-row gap-3">
                {CARD_TYPES.map((type) => (
                  <Chip
                    key={type}
                    className="flex-1"
                    label={CARD_TYPE_LABELS[type]}
                    selected={field.value === type}
                    onPress={() => field.onChange(type)}
                  />
                ))}
              </View>
            )}
          />
        </View>

        <View className="gap-2">
          <FormField control={control} name="issuerName" label="Bank">
            {(input) => (
              <Input
                {...input}
                accessibilityLabel="Bank name"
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
              autoCapitalize="words"
              placeholder="e.g. Platinum"
              returnKeyType="done"
            />
          )}
        </FormField>

        <View className="gap-2">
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
          <View className="gap-2">
            <FieldLabel label="Bill date" hint="day of every month" />
            <View className="flex-row gap-2">
              {BILL_DAY_PRESETS.map((day) => (
                <Chip
                  key={day}
                  className="min-w-0 flex-1 px-2"
                  label={String(day)}
                  selected={isBillDaySelected(day)}
                  onPress={() => selectBillDay(day)}
                />
              ))}
              <Chip
                className="min-w-0 flex-1 px-2"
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
      </View>

      {submitError ? <Notice className="mt-4" message={submitError} /> : null}

      <ScreenActions className="pt-10 pb-0">
        <View className="flex-row items-center justify-center gap-2">
          <Lock color={COLORS.success} size={14} strokeWidth={2} />
          <Text className="font-body text-caption text-muted-foreground">
            {CARD_SCREEN_MESSAGES.encryptedBeforeSave}
          </Text>
        </View>
        <Button title="Save card" loading={isSubmitting} onPress={() => void submit()} />
      </ScreenActions>
    </FormScreen>
  );
}
