import type { PaymentCard } from "@/features/cards/cards.types";
import { CARD_VALIDATION_MESSAGES } from "@/features/cards/cards.messages";
import {
  cardFormSchema,
  toCardFormValues,
  toPaymentCardInput,
  type CardFormValues,
} from "@/features/cards/cards.schemas";

const validCredit: CardFormValues = {
  cardType: "credit",
  number: "4111 1111 1111 1111",
  nameOnCard: "  aman sharma ",
  expiry: "12/40",
  cvv: "123",
  issuerName: " Aurum Bank ",
  cardName: "Platinum",
  design: null,
  dueDay: "17",
  reminderEnabled: true,
  reminderDaysBefore: 2,
};

function fieldErrors(values: CardFormValues) {
  const result = cardFormSchema.safeParse(values);
  const errors: Record<string, string> = {};
  for (const issue of result.error?.issues ?? []) {
    errors[String(issue.path[0])] ??= issue.message;
  }
  return errors;
}

describe("cardFormSchema", () => {
  it("accepts a valid credit card and cleans the values", () => {
    const parsed = cardFormSchema.parse(validCredit);

    expect(parsed.number).toBe("4111111111111111");
    expect(parsed.nameOnCard).toBe("AMAN SHARMA");
    expect(parsed.issuerName).toBe("Aurum Bank");
  });

  it("rejects an invalid card number", () => {
    expect(fieldErrors({ ...validCredit, number: "4111 1111 1111 1112" })).toEqual({
      number: CARD_VALIDATION_MESSAGES.numberInvalid,
    });
  });

  it("rejects a bad or past expiry", () => {
    expect(fieldErrors({ ...validCredit, expiry: "13/40" }).expiry).toBe(
      CARD_VALIDATION_MESSAGES.expiryInvalid,
    );
    expect(fieldErrors({ ...validCredit, expiry: "01/20" }).expiry).toBe(
      CARD_VALIDATION_MESSAGES.expiryPast,
    );
  });

  it("requires a 4-digit CVV for Amex and 3 digits otherwise", () => {
    const amex = { ...validCredit, number: "3782 822463 10005" };

    expect(fieldErrors({ ...amex, cvv: "123" }).cvv).toBe(CARD_VALIDATION_MESSAGES.cvvInvalid(4));
    expect(cardFormSchema.safeParse({ ...amex, cvv: "1234" }).success).toBe(true);
    expect(fieldErrors({ ...validCredit, cvv: "1234" }).cvv).toBe(
      CARD_VALIDATION_MESSAGES.cvvInvalid(3),
    );
  });

  it("rejects a due day outside 1–31 for credit cards", () => {
    expect(fieldErrors({ ...validCredit, dueDay: "32" }).dueDay).toBe(
      CARD_VALIDATION_MESSAGES.dueDayInvalid,
    );
  });

  it("requires the bank name", () => {
    expect(fieldErrors({ ...validCredit, issuerName: "  " }).issuerName).toBe(
      CARD_VALIDATION_MESSAGES.issuerRequired,
    );
  });
});

describe("toPaymentCardInput", () => {
  it("splits the expiry and keeps the due day for credit cards", () => {
    const input = toPaymentCardInput(cardFormSchema.parse(validCredit));

    expect(input.secrets).toEqual({
      number: "4111111111111111",
      cvv: "123",
      expiryMonth: 12,
      expiryYear: 2040,
      nameOnCard: "AMAN SHARMA",
    });
    expect(input.dueDay).toBe(17);
    expect(input.reminderEnabled).toBe(true);
  });

  it("drops the due day and reminder for debit cards", () => {
    const input = toPaymentCardInput(cardFormSchema.parse({ ...validCredit, cardType: "debit" }));

    expect(input.dueDay).toBeNull();
    expect(input.reminderEnabled).toBe(false);
  });

  it("stores an empty card name as null", () => {
    expect(
      toPaymentCardInput(cardFormSchema.parse({ ...validCredit, cardName: " " })).cardName,
    ).toBeNull();
  });
});

it("keeps a picture only while the card is from that bank", () => {
  const design = "axis/rewards";
  const saved = (issuerName: string) =>
    toPaymentCardInput(cardFormSchema.parse({ ...validCredit, issuerName, design })).design;

  expect(saved("Axis Bank")).toBe(design);
  expect(saved("SBI Card")).toBeNull();
});

describe("toCardFormValues", () => {
  const card: PaymentCard = {
    id: "card-1",
    cardType: "credit",
    issuerName: "Axis Bank",
    cardName: null,
    design: null,
    network: "visa",
    lastFour: "1111",
    dueDay: 7,
    reminderEnabled: false,
    reminderDaysBefore: 3,
    paidDueDate: null,
    encryptedSecrets: {
      ciphertext: "",
      iv: "",
      tag: "",
    } as unknown as PaymentCard["encryptedSecrets"],
    keyVersion: 1,
    schemaVersion: 1,
    createdAt: "",
    updatedAt: "",
  };
  const secrets = {
    number: "4111111111111111",
    cvv: "123",
    expiryMonth: 8,
    expiryYear: 2099,
    nameOnCard: "AMAN",
  };

  it("fills the form from a saved card", () => {
    expect(toCardFormValues(card, secrets)).toEqual({
      cardType: "credit",
      number: "4111111111111111",
      nameOnCard: "AMAN",
      expiry: "08/99",
      cvv: "123",
      issuerName: "Axis Bank",
      cardName: "",
      design: null,
      dueDay: "7",
      reminderEnabled: false,
      reminderDaysBefore: 3,
    });
  });

  it("round-trips through the schema back to the same card input", () => {
    const parsed = cardFormSchema.parse(toCardFormValues(card, secrets));
    expect(toPaymentCardInput(parsed)).toMatchObject({
      issuerName: "Axis Bank",
      cardName: null,
      design: null,
      dueDay: 7,
      reminderEnabled: false,
      reminderDaysBefore: 3,
      secrets,
    });
  });
});
