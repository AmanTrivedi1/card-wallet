import { formatCount } from "@/utils/format";
import type { HistoryEntry } from "./admin.schemas";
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
    "This person can’t get messages now. Notifications are off, their app is too old, or they haven’t opened it since you unblocked them or logged them out.",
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
