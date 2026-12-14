import { readCard } from "@/features/cards/nfc/emv-reader";

function fixture(...responses: string[]) {
  return jest.fn(async () => {
    const response = responses.shift();

    if (!response) {
      throw new Error("Unexpected request");
    }

    return response.match(/../g)!.map((byte) => parseInt(byte, 16));
  });
}

const directory = "6f074f05a0000000039000";
const application = "6f078405a0000000039000";

describe("readCard", () => {
  it("reads only number and expiry from a supported contactless response", async () => {
    const exchange = fixture(directory, application, "770d570b4111111111111111d3012f9000");
    expect(await readCard(exchange)).toEqual({ number: "4111111111111111", expiry: "12/30" });
    expect(exchange).toHaveBeenCalledTimes(3);
  });

  it("reads advertised records and leaves unavailable fields blank", async () => {
    const exchange = fixture(
      directory,
      application,
      "80060000080101009000",
      "700a5a0841111111111111119000",
    );
    expect(await readCard(exchange)).toEqual({ number: "4111111111111111" });
  });

  it.each(["6a82", "6f81059000", "6f8200019000"])(
    "rejects unsupported or incomplete data %s",
    async (response) => {
      await expect(readCard(fixture(response))).rejects.toThrow();
    },
  );

  it("does not fill an invalid card number", async () => {
    await expect(
      readCard(fixture(directory, application, "5a0841111111111111129000")),
    ).rejects.toThrow();
  });
});
