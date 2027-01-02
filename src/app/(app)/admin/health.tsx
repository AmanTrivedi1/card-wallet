import { Screen } from "@/components/ui/screen";
import { Button } from "@/components/ui/button";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useAppHealth } from "@/features/admin/hooks/use-admin";
import { HealthChecks } from "@/features/admin/components/health-checks";
import { HealthSummary } from "@/features/admin/components/health-summary";
import { HealthSkeleton } from "@/features/admin/components/health-skeleton";
import { HEALTH_MESSAGES as messages } from "@/features/admin/admin.messages";

export default function AdminHealthScreen() {
  const { status, checks, problems, checkedAt, isChecking, refetch } = useAppHealth();
  return (
    <Screen contentClassName="gap-space-md" onRefresh={refetch}>
      <ScreenHeader back="/admin/home" title={messages.titleStart} accent={messages.titleAccent} />
      {status === "checking" ? <HealthSkeleton /> : null}
      {status === "unreachable" ? (
        <>
          <HealthSummary
            look="unreachable"
            title={messages.unreachableStart}
            accent={messages.unreachableAccent}
            message={messages.unreachableBody}
          />
          <Button title={messages.tryAgain} loading={isChecking} onPress={() => void refetch()} />
        </>
      ) : null}
      {status === "fine" || status === "problem" ? (
        <>
          <HealthSummary
            look={status}
            title={problems ? messages.problemsStart(problems) : messages.fineStart}
            accent={problems ? messages.problemsAccent : messages.fineAccent}
            message={messages.checkedAt(checkedAt)}
          />
          <HealthChecks checks={checks} />
        </>
      ) : null}
    </Screen>
  );
}
