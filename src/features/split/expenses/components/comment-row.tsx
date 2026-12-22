import { Trash2 } from "lucide-react-native";
import { Alert, Pressable, Text, View } from "react-native";
import { Notice } from "@/components/ui/notice";
import { EXPENSE_MESSAGES as messages } from "@/features/split/expenses/expenses.messages";
import type { Comment } from "@/features/split/expenses/expenses.schemas";
import { deleteComment } from "@/features/split/expenses/services/comments.service";
import { GROUP_MESSAGES } from "@/features/split/groups/groups.messages";
import { useSplitAction } from "@/features/split/shared/use-split-action";
import { useTheme } from "@/theme/use-theme";
import { getInitials } from "@/utils/format";

const time = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" });

export type CommentRowProps = { comment: Comment; isMine: boolean };
export function CommentRow({ comment, isMine }: CommentRowProps) {
  const { colors } = useTheme();
  const { run, busy, failed } = useSplitAction();
  const author = comment.author_alias ?? GROUP_MESSAGES.formerMember;
  function confirmDelete() {
    Alert.alert(messages.deleteCommentTitle, messages.deleteCommentHint, [
      { text: messages.cancel, style: "cancel" },
      {
        text: messages.deleteComment,
        style: "destructive",
        onPress: () => void run((userId, signal) => deleteComment(userId, comment.id, signal)),
      },
    ]);
  }
  return (
    <View className="gap-3 rounded-xl border border-border bg-card p-4">
      <View className="flex-row items-center gap-3">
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
            className="-mr-2 size-12 items-center justify-center active:opacity-70"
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
