import { redirectSystemPath } from "@/app/+native-intent";
import {
  currentInvite,
  INVITE_PREFIX,
  observeInvite,
  parseInviteLink,
  showInvite,
} from "@/features/split/invitations/utils/invite-link";

const token = "ab".repeat(32);
const link = INVITE_PREFIX + token;
afterEach(() => showInvite(null));

it("keeps the token out of navigation and makes it available after sign-in", () => {
  expect(redirectSystemPath({ path: link })).toBe("/");
  expect(currentInvite()).toMatchObject({ token });
  const notify = jest.fn();
  const unsubscribe = observeInvite(notify);
  showInvite(null);
  expect(notify).toHaveBeenCalledTimes(1);
  expect(currentInvite()).toBeNull();
  unsubscribe();
});
it("opens the home screen for something shared from another app", () => {
  expect(redirectSystemPath({ path: "cardwallet://expo-sharing" })).toBe("/");
});
it("leaves auth callbacks and unrelated routes alone", () => {
  for (const path of ["cardwallet://callback", "/home", "cardwallet://expo-development-client/"]) {
    expect(redirectSystemPath({ path })).toBe(path);
  }
  expect(currentInvite()).toBeNull();
});
it.each([
  "",
  "cardwallet://join/short",
  link + "?user=other",
  link + "/extra",
  "https://example.test/" + token,
])("rejects malformed or foreign links", (value) => {
  expect(parseInviteLink(value)).toBeUndefined();
});
it("routes invalid invitation links to a safe error without retaining the text", () => {
  expect(redirectSystemPath({ path: link + "?user=other" })).toBe("/");
  expect(currentInvite()).toMatchObject({ token: "" });
});
