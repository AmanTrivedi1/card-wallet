import { HEALTH_MESSAGES as messages } from "@/features/admin/admin.messages";
import type { AppHealth, HealthCheckId } from "@/features/admin/admin.schemas";

const SLOW_ANSWER_MS = 2000;
const BYTES_PER_MB = 1024 * 1024;
const SPACE_LIMIT_MB = 500;
const SPACE_WARNING = 0.8;
const MS_PER_MINUTE = 60_000;
const LATE_JOBS_MINUTES = 120;

export type HealthCheck = {
  id: HealthCheckId;
  isFine: boolean;
  detail: string;
  value?: string;
  fill?: number;
};

export function checkHealth(health: AppHealth, checkedAt: number): HealthCheck[] {
  const isFast = health.answeredInMs < SLOW_ANSWER_MS;
  const usedMb = health.spaceUsed / BYTES_PER_MB;
  const fill = Math.min(1, usedMb / SPACE_LIMIT_MB);
  const hasSpace = fill < SPACE_WARNING;
  const jobsAge = health.jobsRanAt
    ? Math.max(0, Math.floor((checkedAt - Date.parse(health.jobsRanAt)) / MS_PER_MINUTE))
    : null;
  const { notificationsFailed, oldVersions, people } = health;
  return [
    {
      id: "server",
      isFine: isFast,
      detail: isFast ? messages.fast : messages.slow,
      value: messages.seconds(health.answeredInMs),
    },
    {
      id: "space",
      isFine: hasSpace,
      detail: hasSpace ? messages.spaceLeft : messages.spaceLow,
      value: messages.space(Math.ceil(usedMb), SPACE_LIMIT_MB),
      fill,
    },
    {
      id: "jobs",
      isFine: jobsAge !== null && jobsAge < LATE_JOBS_MINUTES,
      detail: jobsAge === null ? messages.jobsNever : messages.jobsRan(jobsAge),
    },
    {
      id: "notifications",
      isFine: notificationsFailed === 0,
      detail: messages.notificationsFailed(notificationsFailed),
    },
    {
      id: "versions",
      isFine: oldVersions === 0,
      detail: messages.oldVersions(oldVersions),
      value: messages.people(people),
    },
  ];
}
