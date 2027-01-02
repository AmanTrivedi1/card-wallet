import { z } from "zod";
import { ADMIN_MESSAGES as messages } from "./admin.messages";

export const MAX_TITLE_LENGTH = 60;
export const MAX_BODY_LENGTH = 240;

export const PEOPLE_FILTERS = ["all", "oldVersions", "notificationsOff"] as const;
export type PeopleFilter = (typeof PEOPLE_FILTERS)[number];

export type Audience = "everyone" | "oldVersions" | "onePerson";

export const messageFormSchema = z.object({
  title: z.string().trim().min(1, messages.titleMissing).max(MAX_TITLE_LENGTH),
  body: z.string().trim().min(1, messages.bodyMissing).max(MAX_BODY_LENGTH),
});
export type MessageFormValues = z.infer<typeof messageFormSchema>;

export const summarySchema = z.object({
  people: z.number(),
  openedThisWeek: z.number(),
  onNewest: z.number(),
  notificationsOn: z.number(),
  oldVersions: z.number(),
  oldVersionsReached: z.number(),
  isPaused: z.boolean(),
});
export type AdminSummary = z.infer<typeof summarySchema>;

export const personSchema = z
  .object({
    id: z.uuid(),
    full_name: z.string().nullable(),
    email: z.string(),
    joined_at: z.string(),
    app_version: z.string().nullable(),
    last_seen_at: z.string().nullable(),
    is_old_version: z.boolean(),
    has_notifications: z.boolean(),
    is_blocked: z.boolean(),
    is_admin: z.boolean(),
  })
  .transform((row) => ({
    id: row.id,
    name: row.full_name || row.email,
    email: row.email,
    joinedAt: row.joined_at,
    version: row.app_version,
    lastSeenAt: row.last_seen_at,
    isOldVersion: row.is_old_version,
    hasNotifications: row.has_notifications,
    isBlocked: row.is_blocked,
    isAdmin: row.is_admin,
  }));
export type AdminPerson = z.infer<typeof personSchema>;
export type PeopleCursor = Pick<AdminPerson, "id" | "joinedAt">;

export const historyEntrySchema = z
  .object({
    id: z.uuid(),
    action: z.enum([
      "message_sent",
      "blocked",
      "unblocked",
      "logged_out",
      "deleted",
      "paused",
      "resumed",
    ]),
    person_name: z.string().nullable(),
    title: z.string().nullable(),
    reached: z.number().nullable(),
    created_at: z.string(),
  })
  .transform((row) => ({
    id: row.id,
    action: row.action,
    personName: row.person_name,
    title: row.title,
    reached: row.reached ?? 0,
    createdAt: row.created_at,
  }));
export type HistoryEntry = z.infer<typeof historyEntrySchema>;
export type HistoryCursor = Pick<HistoryEntry, "id" | "createdAt">;

export type HealthCheckId = "server" | "space" | "jobs" | "notifications" | "versions";

export const healthSchema = z.object({
  spaceUsed: z.number(),
  jobsRanAt: z.string().nullable(),
  notificationsFailed: z.number(),
  people: z.number(),
  oldVersions: z.number(),
});
export type AppHealth = z.infer<typeof healthSchema> & { answeredInMs: number };
