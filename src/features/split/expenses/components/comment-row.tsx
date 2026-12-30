import { useState } from "react";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Trash2 } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { getInitials } from "@/utils/format";
import { Notice } from "@/components/ui/notice";
import { IconButton } from "@/components/ui/icon-button";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import type { Comment } from "@/features/split/expenses/expenses.schemas";
import { useDeleteComment } from "@/features/split/expenses/hooks/use-comments";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";

const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });

export type CommentRowProps = {
  comment: Comment;
  isMine: boolean;
  refetch: () => Promise<unknown>;
};
export function CommentRow({ comment, isMine, refetch }: CommentRowProps) {
  const { colors } = useTheme();
  const { remove, busy, failed } = useDeleteComment(comment.id, refetch);
  const author = comment.author_alias ?? GROUP_MESSAGES.formerMember;
  const [isConfirming, setIsConfirming] = useState(false);
  function confirmDelete() {
    setIsConfirming(false);
    void remove();
  }
  return (
    <Card className="gap-space-sm">
      <View className="flex-row items-center gap-space-sm">
        <View className="size-10 items-center justify-center rounded-full bg-secondary">
          <Text className="type-small-strong text-accent">{getInitials(author)}</Text>
        </View>
        <View className="flex-1">
          <Text className="type-row-title text-foreground">{isMine ? messages.you : author}</Text>
          <Text className="type-description text-muted-foreground">
            {time.format(new Date(comment.created_at))}
          </Text>
        </View>
        {isMine && (
          <IconButton
            icon={Trash2}
            label={messages.deleteComment}
            color={colors.mutedForeground}
            accessibilityState={{ busy }}
            disabled={busy}
            className="-mr-space-xs"
            onPress={() => setIsConfirming(true)}
          />
        )}
      </View>
      <Text className="type-body text-foreground">{comment.body}</Text>
      {failed && <Notice message={messages.deleteCommentFailed} />}
      <ConfirmSheet
        isOpen={isConfirming}
        onClose={() => setIsConfirming(false)}
        onConfirm={confirmDelete}
        icon={Trash2}
        title={messages.deleteCommentTitle}
        accent={messages.commentAccent}
        message={messages.deleteCommentHint}
        confirmLabel={messages.deleteComment}
        cancelLabel={messages.cancel}
      />
    </Card>
  );
}
