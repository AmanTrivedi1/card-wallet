import { CARD_SCREEN_MESSAGES } from "@/features/cards/cards.messages";

describe("CARD_SCREEN_MESSAGES", () => {
  it("uses singular and plural days in the reminder", () => {
    expect(CARD_SCREEN_MESSAGES.reminderSummary(1, "17th")).toBe(
      " We'll remind you 1 day before the 17th every month.",
    );
    expect(CARD_SCREEN_MESSAGES.reminderSummary(2, "17th")).toBe(
      " We'll remind you 2 days before the 17th every month.",
    );
  });

  it("summarizes the saved card", () => {
    expect(CARD_SCREEN_MESSAGES.savedSummary("Aurum Bank Platinum", "4821")).toBe(
      "Aurum Bank Platinum •• 4821 is now in your vault.",
    );
  });
});
