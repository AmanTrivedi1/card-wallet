import type { CameraLine } from "@/features/cards/camera/camera.types";
import { parseCardText } from "@/features/cards/camera/parse-card-text";

const number = "4111111111111111";

function row(text: string, x: number, y: number): CameraLine {
  return { text, bounds: { x, y, width: 60, height: 20 }, elements: [] };
}

describe("camera text positions", () => {
  const stack = [
    row("4000", 60, 20),
    row("0566", 64, 50),
    row("5566", 63, 80),
    row("5556", 66, 110),
  ];
  const splitStack = [row("4 000", 60, 20), stack[1], row("55 66*", 63, 80), stack[3]];

  it("reads portrait rows by position and retains expiry from the original text", () => {
    const lines = [splitStack[2], stack[1], row("EXP 09/32", 60, 140), stack[3], splitStack[0]];
    expect(parseCardText(lines, "vertical")).toEqual({
      number: "4000056655665556",
      expiry: "09/32",
    });
  });

  it("requires a single positioned stack in vertical mode only", () => {
    const horizontal = stack.map((line, index) => row(line.text, 60 + index * 70, 50));
    expect(parseCardText(horizontal, "horizontal")).toEqual(parseCardText(stack));
    expect(parseCardText(horizontal, "vertical")).toBeNull();
    expect(parseCardText([number], "vertical")).toBeNull();
    expect(
      parseCardText(
        [...stack, ...stack.map((line) => row(line.text, 240, line.bounds?.y ?? 0))],
        "vertical",
      ),
    ).toBeNull();
  });

  it("never substitutes another number when the vertical stack is incomplete or invalid", () => {
    const incomplete = [...stack.slice(0, 3), row(number, 240, 140)];
    expect(parseCardText(incomplete, "vertical")).toBeNull();
    expect(parseCardText([...incomplete, row("5557", 60, 110)], "vertical")).toBeNull();
    expect(parseCardText([...stack, row(number, 240, 140)], "vertical")).toBeNull();
  });

  it("reads four aligned rows with OCR gaps and a stray trailing mark", () => {
    const lines = [splitStack[2], splitStack[0], splitStack[3], splitStack[1]];
    expect(parseCardText(lines)).toEqual({ number: "4000056655665556" });
  });

  it("keeps the original horizontal reading rules for split groups", () => {
    const horizontal = splitStack.map((line, index) => row(line.text, 60 + index * 70, 50));
    expect(parseCardText(horizontal)).toBeNull();
    horizontal[2] = row("55 66", 200, 50);
    expect(parseCardText(horizontal)).toEqual({ number: "4000056655665556" });
  });

  it("keeps alignment and validation checks for noisy vertical groups", () => {
    expect(parseCardText([...splitStack.slice(0, 3), row("5556", 300, 110)])).toBeNull();
    expect(parseCardText([...splitStack.slice(0, 3), row("5557", 66, 110)])).toBeNull();
    for (const text of ["55/66", "55O66", "55 666", "55*66"]) {
      expect(parseCardText([splitStack[0], stack[1], row(text, 63, 80), stack[3]])).toBeNull();
    }
  });

  it("reads a shuffled column top to bottom with unrelated text beside it", () => {
    expect(
      parseCardText([
        stack[2],
        row("CVV: 123", 220, 80),
        stack[0],
        row("EXP: 12/30", 200, 50),
        stack[3],
        row("MIRA SHAH", 180, 150),
        stack[1],
      ]),
    ).toEqual({ number: "4000056655665556", expiry: "12/30", nameOnCard: "MIRA SHAH" });
  });

  it("keeps expiry when a row includes both a number group and a date", () => {
    const mixed = {
      ...row("0566 EXP: 12/30", 180, 50),
      elements: [stack[1], row("EXP:", 200, 50), row("12/30", 260, 50)],
    };
    expect(parseCardText([stack[0], stack[3], mixed, stack[2]])).toEqual({
      number: "4000056655665556",
      expiry: "12/30",
    });
  });

  it("preserves horizontal groups, Amex and text without coordinates", () => {
    expect(
      parseCardText(["4111", "1111", "1111", "1111"].map((part, i) => row(part, 60 + i * 70, 50))),
    ).toEqual({ number });
    expect(parseCardText([row("3782 822463 10005", 120, 60)])).toEqual({
      number: "378282246310005",
    });
    expect(parseCardText([{ text: number, bounds: null, elements: [] }])).toEqual({ number });
  });

  it("rejects invalid or competing numbers and never sorts unrelated rows into a card", () => {
    expect(parseCardText([...stack.slice(0, 3), row("5557", 60, 110)])).toBeNull();
    expect(parseCardText([...stack, row(number, 240, 140)])).toBeNull();
    expect(parseCardText([stack[2], stack[0], row("5556", 300, 110), stack[1]])).toBeNull();
  });
});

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
