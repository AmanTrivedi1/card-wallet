import type { PaymentCardInput } from "@/features/cards/cards.types";
import { createCard, decryptCardSecrets, toCardRow } from "@/features/cards/services/cards.service";
import {
  encryptText,
  generateVaultKey,
  VaultDecryptError,
} from "@/features/vault/security/vault-crypto";

const mockUpsert = jest.fn();

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: () => ({
      upsert: (row: unknown) => {
        mockUpsert(row);
        return {
          select: () => ({
            single: async () => ({
              data: {
                ...(row as object),
                paid_due_date: null,
                created_at: "2026-12-13T00:00:00Z",
                updated_at: "2026-12-13T00:00:00Z",
              },
              error: null,
            }),
          }),
        };
      },
    }),
  },
}));

const input: PaymentCardInput = {
  cardType: "credit",
  issuerName: "Aurum Bank",
  cardName: "Platinum",
  color: "gold",
  dueDay: 17,
  reminderEnabled: true,
  reminderDaysBefore: 2,
  secrets: {
    number: "4111111111111111",
    cvv: "123",
    expiryMonth: 8,
    expiryYear: 2029,
    nameOnCard: "AMAN SHARMA",
  },
};

describe("toCardRow", () => {
  it("never puts the number, CVV or expiry in readable columns", () => {
    const row = toCardRow(input, generateVaultKey(), "user-1", "card-1");
    const readable = JSON.stringify({ ...row, encrypted_payload: undefined });

    expect(readable).not.toContain("4111111111111111");
    expect(row).not.toHaveProperty("secrets");
    expect(row.user_id).toBe("user-1");
    expect(row).toMatchObject({ network: "visa", last_four: "1111", due_day: 17 });
  });

  it("forces the due day to null for debit cards", () => {
    expect(
      toCardRow({ ...input, cardType: "debit" }, generateVaultKey(), "user-1", "card-1").due_day,
    ).toBeNull();
  });
});

describe("card secrets encryption", () => {
  it("round-trips with the same vault key", async () => {
    const vaultKey = generateVaultKey();
    const card = await createCard("card-1", toCardRow(input, vaultKey, "user-1", "card-1"));

    expect(card.id).toBe("card-1");
    expect(decryptCardSecrets(vaultKey, card)).toEqual(input.secrets);
  });

  it("sends only encrypted secrets to Supabase", async () => {
    mockUpsert.mockClear();
    await createCard("card-1", toCardRow(input, generateVaultKey(), "user-1", "card-1"));

    const sent = JSON.stringify(mockUpsert.mock.calls[0][0]);
    expect(sent).not.toContain("4111111111111111");
    expect(sent).not.toContain('"123"');
    expect(sent).not.toContain("AMAN SHARMA");
  });

  it("cannot be decrypted with another user's key", async () => {
    const card = await createCard(
      "card-1",
      toCardRow(input, generateVaultKey(), "user-1", "card-1"),
    );

    expect(() => decryptCardSecrets(generateVaultKey(), card)).toThrow(VaultDecryptError);
  });

  it("refuses secrets moved from another card but opens older ones without a card ID", async () => {
    const vaultKey = generateVaultKey();
    const row = toCardRow(input, vaultKey, "user-1", "card-1");
    const moved = await createCard("card-2", row);
    expect(() => decryptCardSecrets(vaultKey, moved)).toThrow(VaultDecryptError);

    const older = encryptText(vaultKey, JSON.stringify({ v: 1, ...input.secrets }));
    expect(decryptCardSecrets(vaultKey, { id: "card-1", encryptedSecrets: older })).toEqual(
      input.secrets,
    );
  });
});
