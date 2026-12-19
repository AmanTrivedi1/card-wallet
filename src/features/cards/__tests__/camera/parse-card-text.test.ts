import { parseCardText } from "@/features/cards/camera/parse-card-text";

const number = "4111111111111111";

describe("parseCardText", () => {
  it("returns only supported fields and ignores security codes and bank labels", () => {
    expect(
      parseCardText([
        "Aurum Bank",
        "4111 1111 1111 1111",
        "VALID FROM 01/22",
        "THRU 08 / 2029",
        "Mira Shah",
        "CVV 123",
        "VISA",
      ]),
    ).toEqual({
      number,
      expiry: "08/29",
      nameOnCard: "MIRA SHAH",
    });
  });

  it("reads grouped digits without guessing unclear details", () => {
    const card = parseCardText([
      "4111",
      "1111",
      "1111",
      "1111",
      "03/28",
      "04/29",
      "MIRA SHAH",
      "OTHER PERSON",
    ]);
    expect(card).toEqual({ number });
  });

  it("joins two printed rows but never crosses labels", () => {
    expect(parseCardText(["4111 1111", "1111 1111"])).toEqual({ number });
    expect(parseCardText(["4111 1111", "VALID THRU", "1111 1111"])).toBeNull();
  });

  it("accepts Amex spacing without filling an invalid expiry", () => {
    expect(parseCardText(["3782 822463 10005", "13/30", "1234"])).toEqual({
      number: "378282246310005",
    });
  });

  it("rejects ambiguous, masked or invalid numbers", () => {
    expect(parseCardText([number, "5555 5555 5555 4444"])).toBeNull();
    expect(parseCardText(["•••• 1111", "VISA"])).toBeNull();
    expect(parseCardText(["4111 1111 1111 1112"])).toBeNull();
    expect(parseCardText([])).toBeNull();
  });
});
