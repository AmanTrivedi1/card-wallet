import { describeEvent } from "@/features/split/groups/utils/describe-event";

const event = {
  event_type: "member_removed",
  actor_id: "a",
  actor_alias: "Asha",
  subject_id: "b",
  subject_alias: "Bilal",
} as const;

it("names both people when someone is removed", () => {
  expect(describeEvent(event, "a")).toBe("You removed Bilal");
  expect(describeEvent(event, "b")).toBe("Asha removed you");
  expect(describeEvent(event, "c")).toBe("Asha removed Bilal");
});

it("does not mistake deleted accounts for the current user", () => {
  const anonymous = {
    ...event,
    actor_id: null,
    actor_alias: null,
    subject_id: null,
    subject_alias: null,
  };
  expect(describeEvent(anonymous)).toBe("Former member removed Former member");
});

it("names nobody for a bill the server added", () => {
  expect(describeEvent({ ...event, event_type: "bill_added", actor_id: null }, "a")).toBe(
    "Repeating expense added",
  );
});

it("never reveals who declined an invitation", () => {
  expect(describeEvent({ ...event, event_type: "declined" }, "c")).not.toContain("Asha");
});
