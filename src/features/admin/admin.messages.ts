import { formatTime } from "@/utils/date";
import { formatCount } from "@/utils/format";
import type { HealthCheckId, HistoryEntry } from "./admin.schemas";
import type { Rejection } from "@/features/split/shared/rejection";

const countPeople = (count: number) => `${formatCount(count)} ${count === 1 ? "person" : "people"}`;

export const ADMIN_MESSAGES = {
  section: "Admin",
  row: "Admin area",
  rowHint: "Only you can see this",
  homeStart: "admin ",
  homeAccent: "area",
  stats: {
    people: "People",
    openedThisWeek: "Opened this week",
    onNewest: "On the newest app",
    notificationsOn: "Notifications on",
  },
  manage: "Manage",
  sendRow: "Send a message",
  sendRowHint: "Notify everyone, or people on old versions",
  peopleRow: "People",
  peopleRowHint: "Find someone and see their app version",
  historyRow: "History",
  historyRowHint: "See what was done, and when",
  historyStart: "admin ",
  historyAccent: "history",
  historyFailed: "Couldn’t load the history. Try again in a moment.",
  historyEmptyStart: "nothing ",
  historyEmptyAccent: "yet",
  historyEmptyBody: "Messages you send and people you block show up here.",
  deletedUser: "Deleted user",
  emergency: "Emergency",
  appRunning: "App is running",
  turnOffApp: "Turn off to pause it for everyone",
  appPaused: "App is paused",
  turnOnApp: "Turn on to open it for everyone",
  theApp: "the app",
  peopleStart: "your ",
  peopleAccent: "people",
  search: "Search by name or email",
  countPeople,
  counting: "Counting people…",
  results: "Search results",
  filterTitle: "Show",
  filters: {
    all: "Everyone",
    oldVersions: "People on old versions",
    notificationsOff: "Notifications off",
  },
  emptyStart: "nobody ",
  emptyAccent: "found",
  emptyBody: "Try another name or email.",
  loadFailed: "Couldn’t load the people. Try again in a moment.",
  refreshFailed: "Couldn’t refresh. These details may be out of date.",
  openingPerson: "Opening this person…",
  personMissing: "This person no longer has an account.",
  backToPeople: "Back to people",
  version: "App version",
  joined: "Joined",
  lastOpened: "Last opened",
  never: "Never",
  deleteRow: "Delete account",
  canUse: "Can use the app",
  turnOff: "Turn off to block",
  blocked: "Blocked",
  turnOn: "Turn on to unblock",
  logOutRow: "Log out everywhere",
  logOutRowHint: "If a phone was lost",
  typeName: "Type the name to delete",
  cancelAction: "Cancel",
  actionUnconfirmed: "Couldn’t confirm that it worked. Try again. It won’t happen twice.",
  cannotReceive:
    "No phone can get messages for this account now. The person is logged out, turned notifications off, has an old version, or hasn’t opened it since you unblocked them.",
  messageStart: "send a ",
  messageAccent: "message",
  to: "To",
  toPerson: (name: string) => `To ${name}`,
  title: "Title",
  titlePlaceholder: "Card Wallet 1.2.0 is ready",
  body: "Message",
  bodyPlaceholder: "What is new, in one or two sentences",
  titleMissing: "Enter a title.",
  bodyMissing: "Enter a message.",
  reach: (count: number) => `${countPeople(count)} with notifications on will get it.`,
  send: { everyone: "Send to everyone", oldVersions: "Send to old versions", onePerson: "Send" },
  tryAgain: "Try again",
  confirmTitle: (count: number) => `send to ${countPeople(count)}?`,
  confirmBody: "You can’t take a message back after it is sent.",
  confirm: "Send",
  cancel: "Go back",
  sent: (count: number) => `Sent to ${countPeople(count)}`,
  unconfirmed: "Couldn’t confirm that it was sent. Try again. Nobody gets it twice.",
  leaveHint: "This message may or may not have been sent.",
} as const;

const countThings = (count: number) => (count === 1 ? "1 thing needs " : `${count} things need `);

const describeAge = (minutes: number) => {
  if (minutes < 1) return "just now";
  const hours = Math.floor(minutes / 60);
  const [count, unit] = hours ? [hours, "hour"] : [minutes, "minute"];
  return `${formatCount(count)} ${unit}${count === 1 ? "" : "s"} ago`;
};

export const HEALTH_MESSAGES = {
  row: "App health",
  titleStart: "app ",
  titleAccent: "health",
  healthy: "Healthy",
  needsLook: "Needs a look",
  notReachable: "Not reachable",
  fineStart: "everything is ",
  fineAccent: "fine",
  problemsStart: countThings,
  problemsAccent: "a look",
  unreachableStart: "can’t reach ",
  unreachableAccent: "the server",
  unreachableBody: "Your internet may be off, or the server is down.",
  checkedAt: (time: number) =>
    `Checked at ${formatTime(new Date(time))}. Pull down to check again.`,
  tryAgain: "Try again",
  whatToDo: "What to do",
  close: "Close",
  fast: "Answers quickly",
  slow: "Answers slowly",
  seconds: (ms: number) => `${(ms / 1000).toFixed(1)} s`,
  spaceLeft: "Plenty left",
  spaceLow: "Almost full",
  space: (used: number, limit: number) => `${formatCount(used)} of ${limit} MB`,
  jobsNever: "A job has never worked",
  jobsRan: (minutes: number) => `Last ran ${describeAge(minutes)}`,
  notificationsFailed: (count: number) =>
    count ? `${formatCount(count)} failed in the last 6 hours` : "None failed in the last 6 hours",
  oldVersions: (count: number) =>
    count ? `${countPeople(count)} on an old version` : "Everyone is on the newest app",
  people: countPeople,
  rowStatus: {
    checking: "Checking…",
    fine: "Everything is fine",
    problem: (count: number) => `${countThings(count)}a look`,
    unreachable: "Couldn’t check. Try again in a moment.",
  },
} as const;

export const HEALTH_CHECKS: Record<
  HealthCheckId,
  { label: string; meaning: string; whatToDo: string }
> = {
  server: {
    label: "Server",
    meaning: "The server took more than 2 seconds to answer, so pages open slowly for everyone.",
    whatToDo:
      "Check your own internet first and pull down to check again. If it stays slow, look at status.supabase.com.",
  },
  space: {
    label: "Space used",
    meaning:
      "The free plan of Supabase has 500 MB. When it is full for some time, the app stops working for everyone.",
    whatToDo: "Delete old test data, or move to a paid plan before it reaches the limit.",
  },
  jobs: {
    label: "Hourly jobs",
    meaning:
      "These add repeating bills and check notifications. They should run every hour, even when nobody uses the app.",
    whatToDo:
      "Wait one hour and check again. If it stays like this, open Supabase and look at Integrations, then Cron.",
  },
  notifications: {
    label: "Notifications",
    meaning: "The service that delivers notifications refused some of them, or did not answer.",
    whatToDo:
      "One or two can fail by chance. If the number grows, look at status.expo.dev and send the message again later.",
  },
  versions: {
    label: "App versions",
    meaning: "People on an old version miss new features and can’t see your messages.",
    whatToDo:
      "Open People and choose People on old versions. Then send them the link to the new app.",
  },
};

export const ACTION_MESSAGES = {
  blocked: {
    title: "block ",
    message:
      "Are you sure you want to block this person? They can’t use the app, and you can unblock them later.",
    confirm: "Block",
    done: (name: string) => `${name} is blocked`,
  },
  unblocked: {
    title: "unblock ",
    message:
      "Are you sure you want to unblock this person? They can use the app again straight away.",
    confirm: "Unblock",
    done: (name: string) => `${name} is unblocked`,
  },
  logged_out: {
    title: "log out ",
    message: "They must log in again on every phone. Nothing is deleted.",
    confirm: "Log out everywhere",
    done: (name: string) => `${name} is logged out`,
  },
  deleted: {
    title: "delete ",
    message:
      "Cards and statements are gone forever. Shared expenses stay as “Deleted user”. You can’t undo this.",
    confirm: "Delete forever",
    done: (name: string) => `${name} is deleted`,
  },
} as const;

export const PAUSE_MESSAGES = {
  paused: {
    title: "pause ",
    message:
      "Nobody can use Card Wallet until you turn it on again. You still can. Nothing is deleted.",
    confirm: "Pause for everyone",
    done: "The app is paused",
  },
  resumed: {
    title: "open ",
    message: "Everyone can use Card Wallet again straight away.",
    confirm: "Open for everyone",
    done: "The app is running again",
  },
} as const;

export const HISTORY_TITLES: Record<
  HistoryEntry["action"],
  (name: string, reached: number) => string
> = {
  message_sent: (_, reached) => `Message sent to ${countPeople(reached)}`,
  blocked: (name) => `${name} blocked`,
  unblocked: (name) => `${name} unblocked`,
  logged_out: (name) => `${name} logged out`,
  deleted: () => "An account was deleted",
  paused: () => "App paused",
  resumed: () => "App running again",
};

export const ACTION_REJECTIONS: Record<Rejection, string> = {
  changed: "This person no longer has an account.",
  invalid: "Couldn’t do this. Update the app and try again.",
  unavailable: "Couldn’t do this. An admin can’t be changed here.",
  departed: "This person no longer has an account.",
};

export const SEND_REJECTIONS: Record<Rejection, string> = {
  changed: "Couldn’t send this message. Try again.",
  invalid: "Couldn’t send this message. Check the title and the text.",
  unavailable: "Couldn’t send this message. This account is not an admin.",
  departed: "Couldn’t send this message. Try again.",
};
