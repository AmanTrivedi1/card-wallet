import { cn } from "@/utils/cn";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { useTheme } from "@/theme/use-theme";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Check, Split } from "lucide-react-native";
import { Checkbox } from "@/components/ui/checkbox";
import { Pressable, Text, View } from "react-native";
import { CATEGORY_ICONS } from "./transaction-icons";
import { ICON_SIZE, ICON_STROKE } from "@/theme/icons";
import { AccentText } from "@/components/ui/accent-text";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { APP_CATEGORIES } from "@/features/statements/statements.constants";
import type { CategoryChoice } from "@/features/statements/hooks/use-category-override";
import type { AppCategory, StatementTransaction } from "@/features/statements/statements.types";
import { APP_CATEGORY_LABELS, CATEGORY_MESSAGES } from "@/features/statements/statements.messages";

export type StatementCategorySheetProps = {
  transaction: StatementTransaction;
  merchant: string;
  currentCategory: AppCategory;
  hasMerchantRule: boolean;
  isSaving: boolean;
  error?: string;
  onSave: (choice: CategoryChoice) => void;
  onForgetMerchantRule: () => void;
  onSplit?: () => void;
  onClose: () => void;
};

export function StatementCategorySheet({
  transaction,
  merchant,
  currentCategory,
  hasMerchantRule,
  isSaving,
  error,
  onSave,
  onForgetMerchantRule,
  onSplit,
  onClose,
}: StatementCategorySheetProps) {
  const { colors } = useTheme();
  const [category, setCategory] = useState(currentCategory);
  const [shouldRemember, setShouldRemember] = useState(false);

  return (
    <BottomSheet isOpen onClose={onClose}>
      <Text accessibilityRole="header" className="type-title text-foreground">
        {CATEGORY_MESSAGES.titleStart}
        <AccentText>{CATEGORY_MESSAGES.titleAccent}</AccentText>
      </Text>
      <Text numberOfLines={1} className="mt-space-xs type-body text-muted-foreground">
        {transaction.description}
      </Text>

      <Card variant="flush" className="mt-space-lg">
        {APP_CATEGORIES.map((option, index) => {
          const Icon = CATEGORY_ICONS[option];
          const isSelected = option === category;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              onPress={() => setCategory(option)}
              className={cn(
                "min-h-touch flex-row items-center gap-space-md px-space-md py-space-sm active:opacity-70",
                index > 0 && "border-t border-border",
              )}
            >
              <Icon color={colors.accent} size={ICON_SIZE.md} strokeWidth={ICON_STROKE.line} />
              <Text className="flex-1 type-body text-foreground">
                {APP_CATEGORY_LABELS[option]}
              </Text>
              {isSelected ? (
                <Check color={colors.accent} size={ICON_SIZE.md} strokeWidth={ICON_STROKE.tick} />
              ) : null}
            </Pressable>
          );
        })}
      </Card>

      {merchant ? (
        <Checkbox
          className="mt-space-lg"
          checked={shouldRemember}
          onCheckedChange={setShouldRemember}
          label={CATEGORY_MESSAGES.remember(merchant)}
          description={CATEGORY_MESSAGES.rememberHint}
        />
      ) : null}
      {error ? <Notice className="mt-space-md" message={error} /> : null}

      <View className="mt-space-xl gap-space-xs">
        <Button
          title={CATEGORY_MESSAGES.save}
          loading={isSaving}
          onPress={() => onSave({ category, shouldRemember: shouldRemember && Boolean(merchant) })}
        />
        {onSplit ? (
          <Button
            variant="secondary"
            icon={Split}
            title={CATEGORY_MESSAGES.splitPurchase}
            disabled={isSaving}
            onPress={onSplit}
          />
        ) : null}
        {hasMerchantRule ? (
          <Button
            variant="link"
            title={CATEGORY_MESSAGES.forgetRule(merchant)}
            disabled={isSaving}
            onPress={onForgetMerchantRule}
          />
        ) : null}
      </View>
    </BottomSheet>
  );
}
