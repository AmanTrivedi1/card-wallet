import { useForm } from "react-hook-form";
import { CommentRow } from "./comment-row";
import { ExpenseRow } from "./expense-row";
import { Card } from "@/components/ui/card";
import { Trash2 } from "lucide-react-native";
import { Input } from "@/components/ui/input";
import { Keyboard, View } from "react-native";
import { usePreventRemove } from "expo-router";
import { retryPage } from "@/lib/query-client";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormField } from "@/components/ui/form-field";
import type { SavedExpenseView } from "./saved-expense";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel } from "@/components/ui/field-label";
import { FormScreen } from "@/components/ui/form-screen";
import { RetryNotice } from "@/components/ui/retry-notice";
import { formatMoney } from "@/features/split/shared/money";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { ScreenHeader } from "@/components/ui/screen-header";
import { CommentRowsSkeleton } from "./comment-rows-skeleton";
import { SkeletonGroup } from "@/components/ui/skeleton-group";
import { commentIllustration } from "@/components/ui/illustrations";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { groupByDay } from "@/features/split/expenses/utils/expense-history";
import { useLeaveConfirmation } from "@/features/split/shared/use-leave-confirmation";
import { useAddComment, useComments } from "@/features/split/expenses/hooks/use-comments";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import {
  commentFormSchema,
  type CommentFormValues,
} from "@/features/split/expenses/expenses.schemas";

export type ExpenseCommentsProps = Pick<SavedExpenseView, "entry" | "userId">;
export function ExpenseComments({ entry, userId }: ExpenseCommentsProps) {
  const query = useComments(entry.id);
  const { save, saving, uncertain, error } = useAddComment(entry.id);
  const { isLeaving, askToLeave, leaveSheet } = useLeaveConfirmation();
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<CommentFormValues>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: { body: "" },
  });
  const comments = query.data?.pages.flat() ?? [];
  const days = groupByDay([...comments].reverse());
  const canPost = !entry.deleted_at && !entry.split_ledgers.archived_at;

  usePreventRemove(!isLeaving && (saving || isDirty), (attempt) => {
    if (saving) return;
    askToLeave(attempt);
  });

  const submit = handleSubmit(async ({ body }) => {
    Keyboard.dismiss();
    if (await save({ expenseId: entry.id, body })) reset();
  });

  return (
    <FormScreen
      sensitive
      contentClassName="gap-space-md"
      action={
        canPost
          ? {
              title: uncertain ? messages.retry : messages.postComment,
              loading: saving,
              onPress: () => void submit(),
            }
          : undefined
      }
      actionHint={error ? <Notice message={error} /> : null}
    >
      <ScreenHeader back="/split" title={messages.commentsTitle} />
      <Card variant="list">
        <ExpenseRow
          icon={CATEGORIES.find((item) => item.key === entry.category)?.icon}
          title={entryTitle(entry.type, entry.title)}
          detail={entry.occurred_on + " · " + formatMoney(entry.total_minor, entry.currency)}
        />
      </Card>
      {query.isPending && (
        <SkeletonGroup>
          <CommentRowsSkeleton />
        </SkeletonGroup>
      )}
      {query.isError && (
        <RetryNotice
          message={messages.commentsError}
          isRetrying={query.isFetching}
          onRetry={() => retryPage(query)}
        />
      )}
      {query.hasNextPage && !query.isFetchNextPageError && (
        <Button
          variant="link"
          title={messages.moreComments}
          loading={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        />
      )}
      {query.isSuccess && !comments.length && (
        <EmptyState
          illustration={commentIllustration}
          title={messages.noCommentsTitle}
          accent={messages.noCommentsAccent}
          description={messages.noComments}
        />
      )}
      {days.map((day) => (
        <View key={day.key} className="gap-space-sm">
          <FieldLabel label={day.label} />
          {day.items.map((comment) => (
            <CommentRow
              key={comment.id}
              comment={comment}
              isMine={comment.author_id === userId}
              refetch={query.refetch}
            />
          ))}
        </View>
      ))}
      {canPost && (
        <FormField control={control} name="body" label={messages.addComment}>
          {(input) => (
            <Input
              {...input}
              accessibilityLabel={messages.addComment}
              editable={!saving && !uncertain}
              multiline
              placeholder={messages.commentPlaceholder}
            />
          )}
        </FormField>
      )}
      <ConfirmSheet
        {...leaveSheet}
        icon={Trash2}
        title={messages.discardTitle}
        accent={messages.commentAccent}
        message={uncertain ? messages.saveError : messages.discardCommentHint}
        confirmLabel={messages.discard}
        cancelLabel={messages.keep}
      />
    </FormScreen>
  );
}
