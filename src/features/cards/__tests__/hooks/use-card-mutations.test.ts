import type { PaymentCardInput } from "@/features/cards/cards.types";
import { QueryClient, skipToken, useQuery } from "@tanstack/react-query";
import { generateVaultKey } from "@/features/vault/security/vault-crypto";
import { cardsQueryKey, useCards } from "@/features/cards/hooks/use-cards";
import {
  useDeleteCard,
  useSaveCard,
  useSetPaidDueDate,
} from "@/features/cards/hooks/use-card-mutations";
import {
  createCard,
  deleteCard,
  setPaidDueDate,
  updateCard,
} from "@/features/cards/services/cards.service";

const mockClient = new QueryClient({
  defaultOptions: { mutations: { retry: false, gcTime: Infinity } },
});
const mockKey = generateVaultKey();
let mockUserId: string | null;
let mockStatus: string;

jest.mock("@/lib/supabase", () => ({}));
jest.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => ({ user: mockUserId ? { id: mockUserId } : null }),
}));
jest.mock("@/features/vault/hooks/use-vault", () => ({
  useVault: () => ({
    status: mockStatus,
    getVaultKey: () => {
      if (mockStatus !== "unlocked") throw new Error("locked");
      return mockKey;
    },
  }),
}));
jest.mock("@/features/cards/services/cards.service", () => ({
  ...jest.requireActual("@/features/cards/services/cards.service"),
  createCard: jest.fn(),
  updateCard: jest.fn(),
  deleteCard: jest.fn(),
  setPaidDueDate: jest.fn(),
}));

jest.mock("expo-crypto", () => ({ randomUUID: jest.fn(() => "new-card") }));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useState: (initial: () => unknown) => [initial(), jest.fn()],
}));

// Run real TanStack mutations and inspect their cache without mounting a native screen.
jest.mock("@tanstack/react-query", () => {
  const actual = jest.requireActual("@tanstack/react-query");
  return {
    ...actual,
    useQueryClient: () => mockClient,
    useQuery: jest.fn(),
    useMutation: (options: unknown) => {
      const observer = new actual.MutationObserver(mockClient, options);
      return { mutateAsync: observer.mutate.bind(observer) };
    },
  };
});
const input: PaymentCardInput = {
  cardType: "credit",
  issuerName: "Example",
  cardName: null,
  color: "gold",
  dueDay: 3,
  reminderEnabled: true,
  reminderDaysBefore: 1,
  secrets: {
    number: "4111111111111111",
    nameOnCard: "TEST NAME",
    cvv: "123",
    expiryMonth: 12,
    expiryYear: 2030,
  },
};

beforeEach(() => {
  jest.clearAllMocks();
  mockClient.clear();
  mockUserId = "a";
  mockStatus = "unlocked";
});

it.each([undefined, "card-1"])(
  "only passes encrypted secrets into the mutation cache for %s",
  async (cardId) => {
    mockClient.setQueryData(cardsQueryKey("a"), []);
    mockClient.setQueryData(cardsQueryKey("b"), []);
    const save = useSaveCard(cardId);
    await save(input);
    const [mutation] = mockClient.getMutationCache().getAll();
    const row = mutation.state.variables;
    expect(row).toEqual(
      expect.objectContaining({
        user_id: "a",
        last_four: "1111",
        encrypted_payload: expect.any(String),
        payload_nonce: expect.any(String),
      }),
    );
    expect(row).not.toHaveProperty("secrets");
    expect(JSON.stringify(row)).not.toMatch(
      /4111111111111111|TEST NAME|"123"|expiryMonth|vaultKey/,
    );
    if (cardId) expect(updateCard).toHaveBeenCalledWith(cardId, row);
    else expect(createCard).toHaveBeenCalledWith("new-card", row);
    expect(mockClient.getQueryState(cardsQueryKey("a"))?.isInvalidated).toBe(true);
    expect(mockClient.getQueryState(cardsQueryKey("b"))?.isInvalidated).toBe(false);
  },
);

it("retries a lost save with the same card ID", async () => {
  (createCard as jest.Mock).mockRejectedValueOnce(new Error("Response lost"));
  const save = useSaveCard();
  await expect(save(input)).rejects.toThrow("Response lost");
  await save({ ...input, issuerName: "Corrected" });
  const [first, second] = (createCard as jest.Mock).mock.calls;
  expect(second[0]).toBe(first[0]);
  expect(second[1].issuer_name).toBe("Corrected");
});

it("scopes deletion to the active account", async () => {
  await useDeleteCard().remove("card-1");
  expect(deleteCard).toHaveBeenCalledWith("card-1", "a");
});

it("marks a bill as paid for the active account and refreshes its cards", async () => {
  mockClient.setQueryData(cardsQueryKey("a"), []);
  await useSetPaidDueDate()("card-1", "2026-12-29");
  expect(setPaidDueDate).toHaveBeenCalledWith("card-1", "a", "2026-12-29");
  expect(mockClient.getQueryState(cardsQueryKey("a"))?.isInvalidated).toBe(true);

  mockStatus = "locked";
  await expect(useSetPaidDueDate()("card-1", null)).rejects.toThrow();
  expect(setPaidDueDate).toHaveBeenCalledTimes(1);
});

it("does not submit a mutation after the vault locks", () => {
  const save = useSaveCard();
  mockStatus = "locked";
  expect(() => save(input)).toThrow();
  expect(mockClient.getMutationCache().getAll()).toHaveLength(0);
});

it("uses separate keys and skips all reads when locked or signed out", () => {
  useCards();
  expect(useQuery).toHaveBeenLastCalledWith(expect.objectContaining({ queryKey: ["cards", "a"] }));
  mockUserId = "b";
  useCards();
  expect(useQuery).toHaveBeenLastCalledWith(expect.objectContaining({ queryKey: ["cards", "b"] }));
  mockStatus = "locked";
  useCards();
  expect(useQuery).toHaveBeenLastCalledWith({ queryKey: ["cards", null], queryFn: skipToken });
  mockStatus = "unlocked";
  mockUserId = null;
  useCards();
  expect(useQuery).toHaveBeenLastCalledWith({ queryKey: ["cards", null], queryFn: skipToken });
});
