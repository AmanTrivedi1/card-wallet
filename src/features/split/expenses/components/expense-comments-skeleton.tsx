import { View } from "react-native";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { CommentRowsSkeleton } from "./comment-rows-skeleton";
import { ExpenseRowsSkeleton } from "./expense-rows-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

export function ExpenseCommentsSkeleton() {
  return (
    <FormScreen sensitive action={{ title: messages.postComment }}>
      <ScreenHeader back="/split" title={messages.commentsTitle} />
      <SkeletonGroup className="gap-space-md pt-space-md">
        <Card variant="list">
          <ExpenseRowsSkeleton count={1} />
        </Card>
        <CommentRowsSkeleton />
        <View className="gap-space-xs">
          <FieldLabel label={messages.addComment} />
          <Skeleton className="h-input" />
        </View>
      </SkeletonGroup>
    </FormScreen>
  );
}
