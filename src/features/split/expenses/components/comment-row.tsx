import { Trash2 } from "lucide-react-native";
import { useTheme } from "@/theme/use-theme";
import { getInitials } from "@/utils/format";
import { Notice } from "@/components/ui/notice";
import { Alert, Pressable, Text, View } from "react-native";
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
  function confirmDelete() {
    Alert.alert(messages.deleteCommentTitle, messages.deleteCommentHint, [
      { text: messages.cancel, style: "cancel" },
      {
        text: messages.deleteComment,
        style: "destructive",
        onPress: () => void remove(),
      },
    ]);
  }
  return (
    <View className="gap-space-sm rounded-xl border border-border bg-card p-card">
      <View className="flex-row items-center gap-space-sm">
        <View className="size-10 items-center justify-center rounded-full bg-secondary">
          <Text className="font-body-semibold text-xs text-accent">{getInitials(author)}</Text>
        </View>
        <View className="flex-1">
          <Text className="font-body-semibold text-md text-foreground">
            {isMine ? messages.you : author}
          </Text>
          <Text className="font-body text-sm text-muted-foreground">
            {time.format(new Date(comment.created_at))}
          </Text>
        </View>
        {isMine && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={messages.deleteComment}
            accessibilityState={{ disabled: busy, busy }}
            className="-mr-space-xs size-touch items-center justify-center active:opacity-70"
            disabled={busy}
            onPress={confirmDelete}
          >
            <Trash2 color={colors.mutedForeground} size={18} />
          </Pressable>
        )}
      </View>
      <Text className="font-body text-md text-foreground">{comment.body}</Text>
      {failed && <Notice message={messages.deleteCommentFailed} />}
    </View>
  );
}
