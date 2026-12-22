import { Heart, House, TreePalm, UsersRound } from "lucide-react-native";
import { coupleArt } from "./assets/couple-art";
import { homeArt } from "./assets/home-art";
import { otherArt } from "./assets/other-art";
import { tripArt } from "./assets/trip-art";
import { GROUP_MESSAGES } from "./groups.messages";

export const GROUP_ICONS = { trip: TreePalm, home: House, couple: Heart, other: UsersRound };
export const GROUP_ART = { trip: tripArt, home: homeArt, couple: coupleArt, other: otherArt };
export const GROUP_TYPES = [
  { value: "trip", label: GROUP_MESSAGES.types.trip },
  { value: "home", label: GROUP_MESSAGES.types.home },
  { value: "couple", label: GROUP_MESSAGES.types.couple },
  { value: "other", label: GROUP_MESSAGES.types.other },
] as const;
