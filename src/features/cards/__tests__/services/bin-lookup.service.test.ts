import { lookupBin, parseBinResponse } from "@/features/cards/services/bin-lookup.service";

const mockInvoke = jest.fn();

jest.mock("@/lib/supabase", () => ({
  supabase: {
    functions: {
      invoke: (...args: unknown[]) => mockInvoke(...args),
    },
  },
}));

const foundResponse = {
  found: true,
  issuerName: "Example Bank",
  cardType: "credit",
  cardLevel: "Platinum",
  network: "visa",
  country: "US",
};

describe("parseBinResponse", () => {
  it("maps a found response to BIN information", () => {
    expect(parseBinResponse(foundResponse)).toEqual({
      issuerName: "Example Bank",
      cardType: "credit",
      cardLevel: "Platinum",
      network: "visa",
      country: "US",
    });
  });

  it.each([
    ["not found", { found: false }],
    ["malformed", { found: true, issuerName: "Example Bank" }],
    ["unknown card type", { ...foundResponse, cardType: "prepaid" }],
  ])("returns null for %s data", (_description, data) => {
    expect(parseBinResponse(data)).toBeNull();
  });
});

describe("lookupBin", () => {
  beforeEach(() => {
    mockInvoke.mockReset();
  });

  it("returns null when the function reports an error", async () => {
    mockInvoke.mockResolvedValue({ data: null, error: new Error("offline") });

    await expect(lookupBin("411111")).resolves.toBeNull();
  });

  it("returns null when the function invocation rejects", async () => {
    mockInvoke.mockRejectedValue(new Error("offline"));

    await expect(lookupBin("411111")).resolves.toBeNull();
  });

  it("sends only the BIN to the Edge Function", async () => {
    mockInvoke.mockResolvedValue({ data: foundResponse, error: null });

    await lookupBin("411111");

    expect(mockInvoke).toHaveBeenCalledWith("bin-lookup", {
      body: { bin: "411111" },
    });
  });

  it("does not send an invalid BIN", async () => {
    await expect(lookupBin("4111111111111111")).resolves.toBeNull();
    expect(mockInvoke).not.toHaveBeenCalled();
  });
});
