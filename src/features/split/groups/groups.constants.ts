import { homeArt } from "./assets/home-art";
import { tripArt } from "./assets/trip-art";
import { otherArt } from "./assets/other-art";
import { coupleArt } from "./assets/couple-art";
import type { GroupEvent } from "./groups.schemas";
import { GROUP_MESSAGES } from "./groups.messages";
import {
  Banknote,
  Heart,
  House,
  Mail,
  MailX,
  MessageSquare,
  Pencil,
  Percent,
  ReceiptText,
  Repeat,
  RotateCcw,
  Shuffle,
  Trash2,
  TreePalm,
  Undo2,
  UserMinus,
  UserPlus,
  UsersRound,
  type LucideIcon,
} from "lucide-react-native";

export const GROUP_ICONS = { trip: TreePalm, home: House, couple: Heart, other: UsersRound };
export const GROUP_ART = { trip: tripArt, home: homeArt, couple: coupleArt, other: otherArt };
export const GROUP_TYPES = [
  { value: "trip", label: GROUP_MESSAGES.types.trip },
  { value: "home", label: GROUP_MESSAGES.types.home },
  { value: "couple", label: GROUP_MESSAGES.types.couple },
  { value: "other", label: GROUP_MESSAGES.types.other },
] as const;

export const EVENT_ICONS: Record<GroupEvent["event_type"], LucideIcon> = {
  created: UsersRound,
  edited: Pencil,
  invited: Mail,
  revoked: MailX,
  joined: UserPlus,
  declined: MailX,
  expense_added: ReceiptText,
  expense_edited: Pencil,
  expense_deleted: Trash2,
  expense_restored: RotateCcw,
  refund_added: Undo2,
  payment_recorded: Banknote,
  payment_reversed: Undo2,
  default_changed: Percent,
  simplified: Shuffle,
  restored: Shuffle,
  comment_added: MessageSquare,
  member_left: UserMinus,
  member_removed: UserMinus,
  group_deleted: Trash2,
  group_restored: RotateCcw,
  repeat_set: Repeat,
  repeat_stopped: Repeat,
  bill_added: Repeat,
};
