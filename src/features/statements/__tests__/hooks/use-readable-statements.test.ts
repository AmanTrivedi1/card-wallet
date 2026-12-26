import { useCards } from "@/features/cards/hooks/use-cards";
import { useStatementsDueFrom } from "@/features/statements/hooks/use-statements";
import {
  useReadableStatements,
  useTotalDue,
} from "@/features/statements/hooks/use-readable-statements";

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
  useStatementsDueFrom: jest.fn(() => ({
    data: [
      { id: "due", cardId: "card-1", dueDate: "2027-01-06" },
      { id: "broken", cardId: "card-2", dueDate: "2027-01-06" },
    ],
  })),
}));
jest.mock("@/features/statements/utils/statement-history", () => ({
  ...jest.requireActual("@/features/statements/utils/statement-history"),
  readStatementPayload: ({ id }: { id: string }) =>
    id === "broken" ? null : { transactions: [], totalDuePaise: 1248050 },
}));

const useReadableIds = () => useReadableStatements().readable.map(({ saved }) => saved.id);

it("ignores cached statements of a deleted card once the cards are known", () => {
  (useCards as jest.Mock).mockReturnValueOnce({ data: [{ id: "card-1" }] });
  expect(useReadableIds()).toEqual(["kept"]);
  (useCards as jest.Mock).mockReturnValueOnce({ data: undefined });
  expect(useReadableIds()).toEqual(["kept", "removed"]);
});

it("reads the total due only for the card and bill it belongs to", () => {
  const getTotalDue = useTotalDue(new Date(2027, 0, 2));
  expect(useStatementsDueFrom).toHaveBeenCalledWith("2026-12-26");
  expect(getTotalDue("card-1", new Date(2027, 0, 5))).toBe(1248050);
  expect(getTotalDue("card-1", new Date(2027, 1, 5))).toBeNull();
  expect(getTotalDue("card-2", new Date(2027, 0, 5))).toBeNull();
  expect(getTotalDue("card-3", new Date(2027, 0, 5))).toBeNull();
});
