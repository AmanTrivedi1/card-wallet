import type { PaymentCard } from "@/features/cards/cards.types";
import { planBillReminders } from "@/features/bills/bill-reminders";

function makeCard(overrides: Partial<PaymentCard> = {}): PaymentCard {
  return {
    id: "card-1",
    cardType: "credit",
    issuerName: "Example Bank",
    cardName: "Platinum",
    network: "visa",
    lastFour: "1111",
    color: "graphite",
    dueDay: 7,
    reminderEnabled: true,
    reminderDaysBefore: 2,
    paidDueDate: null,
    encryptedSecrets: {} as PaymentCard["encryptedSecrets"],
    keyVersion: 1,
    schemaVersion: 1,
    createdAt: "",
    updatedAt: "",
    ...overrides,
  };
}

const fireDates = (cards: PaymentCard[], now: Date) =>
  planBillReminders(cards, now).map((reminder) => reminder.fireAt.toDateString());

describe("planBillReminders", () => {
  const now = new Date(2026, 11, 13, 15, 0); // 13 Dec 2026, 3 pm

  it("plans the next three reminders, N days before the due date at 10 am", () => {
    const [first, ...rest] = planBillReminders([makeCard()], now);

    expect(first).toEqual({
      fireAt: new Date(2027, 0, 5, 10, 0),
      dueDate: new Date(2027, 0, 7),
      title: "Card Wallet",
      body: "Bill due in 2 days · 7 Jan",
    });
    expect(rest.map((reminder) => reminder.fireAt)).toEqual([
      new Date(2027, 1, 5, 10, 0),
      new Date(2027, 2, 5, 10, 0),
    ]);
  });

  it("includes this month's reminder while it's still ahead", () => {
    expect(fireDates([makeCard({ dueDay: 20 })], now)[0]).toBe(
      new Date(2026, 11, 18).toDateString(),
    );
  });

  it("skips a reminder whose time has passed today", () => {
    const morning = new Date(2027, 0, 5, 9, 0);
    const afternoon = new Date(2027, 0, 5, 11, 0);
    expect(fireDates([makeCard()], morning)[0]).toBe(new Date(2027, 0, 5).toDateString());
    expect(fireDates([makeCard()], afternoon)[0]).toBe(new Date(2027, 1, 5).toDateString());
  });

  it("crosses into the previous month for early bill days", () => {
    // Bill on the 1st, 2 days before: 30 Dec for 1 Jan.
    expect(fireDates([makeCard({ dueDay: 1 })], now)[0]).toBe(
      new Date(2026, 11, 30).toDateString(),
    );
  });

  it("keeps three future reminders after next month's early alert has fired", () => {
    const dates = fireDates([makeCard({ dueDay: 1 })], new Date(2026, 11, 31));
    expect(dates).toEqual(
      [new Date(2027, 0, 30), new Date(2027, 1, 27), new Date(2027, 2, 30)].map((date) =>
        date.toDateString(),
      ),
    );
  });

  it("uses the last day of short months for a bill day of 31", () => {
    const reminders = planBillReminders([makeCard({ dueDay: 31 })], new Date(2027, 1, 1));
    expect(reminders[0]?.dueDate).toEqual(new Date(2027, 1, 28));
    expect(reminders[0]?.fireAt).toEqual(new Date(2027, 1, 26, 10, 0));
  });

  it("says 'today' and 'tomorrow' for short notice", () => {
    expect(planBillReminders([makeCard({ reminderDaysBefore: 0 })], now)[0]?.body).toBe(
      "Bill due today · 7 Jan",
    );
    expect(planBillReminders([makeCard({ reminderDaysBefore: 1 })], now)[0]?.body).toBe(
      "Bill due tomorrow · 7 Jan",
    );
  });

  it("skips only the paid bill and keeps three reminders", () => {
    const paid = makeCard({ dueDay: 20, paidDueDate: "2026-12-20" });
    expect(fireDates([paid], now)).toEqual(
      [new Date(2027, 0, 18), new Date(2027, 1, 18), new Date(2027, 2, 18)].map((date) =>
        date.toDateString(),
      ),
    );
    expect(fireDates([{ ...paid, paidDueDate: "2026-11-20" }], now)[0]).toBe(
      new Date(2026, 11, 18).toDateString(),
    );
  });

  it("leaves out debit cards, cards without a bill day and reminders turned off", () => {
    const cards = [
      makeCard({ id: "debit", cardType: "debit" }),
      makeCard({ id: "no-day", dueDay: null }),
      makeCard({ id: "off", reminderEnabled: false }),
    ];
    expect(planBillReminders(cards, now)).toEqual([]);
  });

  it("omits card identifiers and names from every reminder", () => {
    const reminders = planBillReminders([makeCard()], now);
    for (const reminder of reminders) {
      expect(JSON.stringify(reminder)).not.toMatch(/card-1|Example Bank|Platinum|1111/);
    }
  });
});
