import { useCards } from "@/features/cards/hooks/use-cards";
import { useReadableStatements } from "@/features/statements/hooks/use-readable-statements";

jest.mock("@/lib/supabase", () => ({ supabase: {} }));
jest.mock("@/features/cards/hooks/use-cards", () => ({ useCards: jest.fn() }));
jest.mock("@/features/vault/hooks/use-vault", () => ({
  useVault: () => ({ getVaultKey: jest.fn() }),
}));
jest.mock("@/features/statements/hooks/use-statements", () => ({
  useAllStatements: () => ({
    data: [
      { id: "kept", cardId: "card-1" },
      { id: "removed", cardId: "deleted-card" },
    ],
  }),
}));
jest.mock("@/features/statements/utils/statement-history", () => ({
  readStatementPayload: () => ({ transactions: [] }),
}));

const useReadableIds = () => useReadableStatements().readable.map(({ saved }) => saved.id);

it("ignores cached statements of a deleted card once the cards are known", () => {
  (useCards as jest.Mock).mockReturnValueOnce({ data: [{ id: "card-1" }] });
  expect(useReadableIds()).toEqual(["kept"]);
  (useCards as jest.Mock).mockReturnValueOnce({ data: undefined });
  expect(useReadableIds()).toEqual(["kept", "removed"]);
});
