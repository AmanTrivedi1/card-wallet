import { zodResolver } from "@hookform/resolvers/zod";
import { usePreventRemove } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Alert, Keyboard, Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field-label";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { CATEGORIES } from "@/features/split/expenses/expenses.constants";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import {
  commentFormSchema,
  type CommentFormValues,
} from "@/features/split/expenses/expenses.schemas";
import { useComments } from "@/features/split/expenses/hooks/use-comments";
import { useSaveEntry } from "@/features/split/expenses/hooks/use-save-entry";
import { addComment } from "@/features/split/expenses/services/comments.service";
import { groupByDay } from "@/features/split/expenses/utils/expense-history";
import { entryTitle } from "@/features/split/expenses/utils/payments";
import { formatMoney } from "@/features/split/shared/money";
import { CommentRow } from "./comment-row";
import { ExpenseHeading } from "./expense-heading";
import { ExpenseRow } from "./expense-row";
import type { SavedExpenseView } from "./saved-expense";

export type ExpenseCommentsProps = Pick<SavedExpenseView, "entry" | "userId">;
export function ExpenseComments({ entry, userId }: ExpenseCommentsProps) {
  const query = useComments(entry.id);
  const { save, saving, uncertain, error } = useSaveEntry(addComment);
  const [leaving, setLeaving] = useState(false);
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

  usePreventRemove(!leaving && (saving || isDirty), ({ repeat }) => {
    if (saving) return;
    Alert.alert(messages.discardComment, uncertain ? messages.saveError : undefined, [
      { text: messages.keep, style: "cancel" },
      {
        text: messages.discard,
        style: "destructive",
        onPress: () => {
          setLeaving(true);
          repeat();
        },
      },
    ]);
  });

  const submit = handleSubmit(async ({ body }) => {
    Keyboard.dismiss();
    if (await save({ expenseId: entry.id, body })) reset();
  });

  return (
    <FormScreen
      sensitive
      contentClassName="gap-4"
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
      <ExpenseHeading title={messages.commentsTitle} />
      <View className="rounded-xl border border-border bg-card px-4">
        <ExpenseRow
          icon={CATEGORIES.find((item) => item.key === entry.category)?.icon}
          title={entryTitle(entry.type, entry.title)}
          detail={entry.occurred_on + " · " + formatMoney(entry.total_minor, entry.currency)}
        />
      </View>
      {query.isPending && <ActivityIndicator className="text-accent" />}
      {query.isError && (
        <>
          <Notice message={messages.commentsError} />
          <Button
            variant="link"
            title={messages.retry}
            loading={query.isFetching}
            onPress={() =>
              void (query.isFetchNextPageError ? query.fetchNextPage() : query.refetch())
            }
          />
        </>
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
        <Text className="font-body text-sm text-muted-foreground">{messages.noComments}</Text>
      )}
      {days.map((day) => (
        <View key={day.key} className="gap-3">
          <FieldLabel label={day.label} />
          {day.items.map((comment) => (
            <CommentRow key={comment.id} comment={comment} isMine={comment.author_id === userId} />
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
    </FormScreen>
  );
}
