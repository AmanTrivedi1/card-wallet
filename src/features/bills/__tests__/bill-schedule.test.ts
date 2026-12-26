import type { PaymentCard } from "@/features/cards/cards.types";
import { maskCardNumberLong } from "@/features/cards/utils/card-number";
import {
  getSharedReminderDays,
  getNextUnpaidBill,
  getUpcomingBills,
} from "@/features/bills/bill-schedule";
import {
  daysUntil,
  formatDayMonth,
  formatDaysUntil,
  formatMonthYear,
  getNextDueDate,
} from "@/utils/date";

describe("due dates", () => {
  const today = new Date(2026, 11, 13); // 13 Dec 2026

  it("returns this month's date when it's still ahead", () => {
    expect(getNextDueDate(17, today)).toEqual(new Date(2026, 11, 17));
    expect(daysUntil(getNextDueDate(17, today), today)).toBe(4);
  });

  it("rolls over to next month (and year) when this month's date has passed", () => {
    expect(getNextDueDate(5, today)).toEqual(new Date(2027, 0, 5));
  });

  it("counts the due day itself as today", () => {
    expect(daysUntil(getNextDueDate(13, today), today)).toBe(0);
  });

  it("uses the last day of short months", () => {
    expect(getNextDueDate(31, new Date(2027, 1, 10))).toEqual(new Date(2027, 1, 28));
  });
});

describe("home helpers", () => {
  const today = new Date(2026, 11, 13); // 13 Dec 2026

  const card = (overrides: Partial<PaymentCard>): PaymentCard => ({
    id: "id",
    cardType: "credit",
    issuerName: "Bank",
    cardName: null,
    network: "visa",
    lastFour: "1111",
    color: "graphite",
    dueDay: null,
    reminderEnabled: false,
    reminderDaysBefore: 2,
    paidDueDate: null,
    encryptedSecrets: { ciphertext: "", nonce: "" },
    keyVersion: 1,
    schemaVersion: 1,
    createdAt: "",
    updatedAt: "",
    ...overrides,
  });

  it("masks the full number on a card face", () => {
    expect(maskCardNumberLong("4821")).toBe("•••• •••• •••• 4821");
  });

  it("says today, tomorrow or in N days", () => {
    expect(formatDaysUntil(0)).toBe("today");
    expect(formatDaysUntil(1)).toBe("tomorrow");
    expect(formatDaysUntil(4)).toBe("in 4 days");
  });

  it("formats day and month", () => {
    expect(formatDayMonth(new Date(2026, 11, 17))).toBe("17 Dec");
  });

  it("picks the credit card due soonest", () => {
    const cards = [
      card({ id: "a", dueDay: 22 }),
      card({ id: "b", dueDay: 17 }),
      card({ id: "c", dueDay: 5 }), // rolls over to 5 Jan
    ];
    const upcoming = getNextUnpaidBill(cards, today);

    expect(upcoming?.card.id).toBe("b");
    expect(upcoming?.daysUntil).toBe(4);
    expect(upcoming?.dueDate).toEqual(new Date(2026, 11, 17));
  });

  it("passes over a paid bill, then waits for that card's next one", () => {
    const paid = card({ id: "paid", dueDay: 17, paidDueDate: "2026-12-17" });
    const unpaid = card({ id: "unpaid", dueDay: 22 });

    expect(getNextUnpaidBill([paid, unpaid], today)?.card.id).toBe("unpaid");
    expect(getNextUnpaidBill([paid], today)).toMatchObject({
      dueDate: new Date(2027, 0, 17),
      daysUntil: 35,
    });
  });

  it("ignores debit cards and cards without a bill day", () => {
    expect(
      getNextUnpaidBill([card({ dueDay: null }), card({ cardType: "debit" })], today),
    ).toBeNull();
  });
});

describe("bills helpers", () => {
  const today = new Date(2026, 11, 13); // Sunday 13 Dec 2026
  const card = (overrides: Partial<PaymentCard>): PaymentCard => ({
    id: "card",
    cardType: "credit",
    issuerName: "Example Bank",
    cardName: null,
    network: "visa",
    lastFour: "1111",
    color: "graphite",
    dueDay: 17,
    reminderEnabled: true,
    reminderDaysBefore: 2,
    paidDueDate: null,
    encryptedSecrets: {} as PaymentCard["encryptedSecrets"],
    keyVersion: 1,
    schemaVersion: 1,
    createdAt: "",
    updatedAt: "",
    ...overrides,
  });

  it("lists credit card bills soonest first, skipping debit cards and cards without a day", () => {
    const bills = getUpcomingBills(
      [
        card({ id: "late", dueDay: 28 }),
        card({ id: "debit", cardType: "debit", dueDay: 14 }),
        card({ id: "none", dueDay: null }),
        card({ id: "next-month", dueDay: 5 }),
        card({ id: "soon", dueDay: 17 }),
      ],
      today,
    );
    expect(bills.map((bill) => [bill.card.id, bill.daysUntil])).toEqual([
      ["soon", 4],
      ["late", 15],
      ["next-month", 23],
    ]);
  });

  it("counts a bill as paid only until its due date has passed", () => {
    const paid = [card({ dueDay: 31, paidDueDate: "2026-12-31" })];

    expect(getUpcomingBills(paid, today)[0]).toMatchObject({
      isPaid: true,
      dueDate: new Date(2026, 11, 31),
      nextUnpaidDate: new Date(2027, 0, 31),
    });
    expect(getUpcomingBills(paid, new Date(2026, 11, 31, 23, 59))[0]?.isPaid).toBe(true);
    expect(getUpcomingBills(paid, new Date(2027, 0, 1))[0]).toMatchObject({
      isPaid: false,
      dueDate: new Date(2027, 0, 31),
    });
  });

  it("formats the month and year", () => {
    expect(formatMonthYear(today)).toBe("December 2026");
  });

  it("finds the shared reminder lead time", () => {
    expect(getSharedReminderDays([card({}), card({ id: "b" })])).toBe(2);
    expect(getSharedReminderDays([card({}), card({ id: "b", reminderDaysBefore: 3 })])).toBe(
      "mixed",
    );
    expect(getSharedReminderDays([card({ reminderEnabled: false })])).toBeNull();
    expect(getSharedReminderDays([])).toBeNull();
  });
});
