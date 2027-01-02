import { checkHealth } from "@/features/admin/utils/health";
import type { AppHealth } from "@/features/admin/admin.schemas";

const now = Date.parse("2027-01-02T12:00:00Z");
const MB = 1024 * 1024;
const healthy: AppHealth = {
  answeredInMs: 240,
  spaceUsed: 24 * MB,
  jobsRanAt: "2027-01-02T11:48:00Z",
  notificationsFailed: 0,
  people: 3,
  oldVersions: 0,
};

const check = (changes: Partial<AppHealth>) => checkHealth({ ...healthy, ...changes }, now);
const problems = (changes: Partial<AppHealth>) =>
  check(changes)
    .filter(({ isFine }) => !isFine)
    .map(({ id, detail }) => [id, detail]);

it("finds nothing wrong with a healthy app", () => {
  expect(problems({})).toEqual([]);
  expect(check({}).map(({ value }) => value)).toEqual([
    "0.2 s",
    "24 of 500 MB",
    undefined,
    undefined,
    "3 people",
  ]);
});

it("notices a slow server and a database that is almost full", () => {
  expect(problems({ answeredInMs: 2000 })).toEqual([["server", "Answers slowly"]]);
  expect(problems({ spaceUsed: 399 * MB })).toEqual([]);
  expect(problems({ spaceUsed: 400 * MB })).toEqual([["space", "Almost full"]]);
  expect(check({ spaceUsed: 900 * MB })[1]?.fill).toBe(1);
});

it("notices jobs that are late or never worked", () => {
  expect(problems({ jobsRanAt: "2027-01-02T10:01:00Z" })).toEqual([]);
  expect(problems({ jobsRanAt: "2027-01-02T07:00:00Z" })).toEqual([
    ["jobs", "Last ran 5 hours ago"],
  ]);
  expect(problems({ jobsRanAt: null })).toEqual([["jobs", "A job has never worked"]]);
  expect(check({ jobsRanAt: "2027-01-02T12:00:30Z" })[2]?.detail).toBe("Last ran just now");
});

it("counts failed notifications and people on an old version", () => {
  expect(problems({ notificationsFailed: 2, oldVersions: 1 })).toEqual([
    ["notifications", "2 failed in the last 6 hours"],
    ["versions", "1 person on an old version"],
  ]);
});
