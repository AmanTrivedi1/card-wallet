import { Card } from "@/components/ui/card";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { CommentRowsSkeleton } from "./comment-rows-skeleton";
import { ExpenseRowsSkeleton } from "./expense-rows-skeleton";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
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
        <FieldSkeleton label={messages.addComment} />
      </SkeletonGroup>
    </FormScreen>
  );
}
