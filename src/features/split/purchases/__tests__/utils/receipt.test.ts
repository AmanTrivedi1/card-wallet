import { generateVaultKey } from "@/features/vault/security/vault-crypto";
import { parseReceipt, receiptSource } from "@/features/split/purchases/utils/receipt";

const today = new Date(2027, 0, 10);

function receipt(large: string, small: string, extra: string[] = []) {
  return [
    { text: "Transaction Successful", height: 44 },
    { text: "01:20 pm on 01 Jan 2027", height: 34 },
    { text: "Paid to", height: 36 },
    { text: "Test Cafe", height: 46 },
    { text: "T2701011320551234567890", height: 38 },
    { text: "XXXXXX1234", height: 38 },
    { text: "UTR: 412345678901", height: 34 },
    { text: large, height: 64 },
    { text: small, height: 38 },
    ...extra.map((text) => ({ text, height: 30 })),
  ];
}

it("reads who was paid, when and the transaction ID", () => {
  expect(parseReceipt(receipt("R480", "480"), today)).toEqual({
    name: "Test Cafe",
    amountsPaise: [48_000],
    date: "2027-01-01",
    reference: "T2701011320551234567890",
  });
});

it.each([
  ["480", "<480", 48_000],
  ["E1,250", "1,250", 125_000],
  ["R75.50", "75.50", 7_550],
  ["{2,300", "2,300", 230_000],
  ["₹7,099", "7,099", 709_900],
  ["7,099", "7,099", 709_900],
  ["Rs. 20", "20", 2_000],
])("reads %p beside %p", (large, small, paise) => {
  expect(parseReceipt(receipt(large, small), today).amountsPaise).toEqual([paise]);
});

it.each([
  ["799", "799", [79_900, 9_900]],
  ["71,250", "1,250", [7_125_000, 125_000]],
])("asks when %p may hide a rupee sign", (large, small, amounts) => {
  expect(parseReceipt(receipt(large, small), today).amountsPaise).toEqual(amounts);
});

it("reads a receipt shared as text", () => {
  const text = "You paid ₹1,250.50 to Priya Sharma\non 5 January 2027";
  const lines = text.split("\n").map((line) => ({ text: line, height: 0 }));
  expect(parseReceipt(lines, today)).toMatchObject({
    name: "Priya Sharma",
    amountsPaise: [125_050],
    date: "2027-01-05",
  });
});

it.each([
  "You paid Rs. 20 to Priya Sharma on 1 January 2027. UPI transaction ID 512345678901",
  "Sent ₹20 to Priya Sharma via UPI, ref 512345678901",
  "Paid ₹20 to Priya Sharma (priya@bank)",
  "Paid to\n9876543210\npriya@bank\nPriya Sharma\n₹20",
])("shares only the name from %p", (text) => {
  const lines = text.split("\n").map((line) => ({ text: line, height: 0 }));
  expect(parseReceipt(lines, today)).toMatchObject({
    name: "Priya Sharma",
    amountsPaise: [2_000],
  });
});

it("keeps a short number in a shop's name", () => {
  const lines = ["Paid to", "Cafe 24", "Transaction ID"].map((text) => ({ text, height: 0 }));
  expect(parseReceipt(lines, today).name).toBe("Cafe 24");
});

it("uses today for a missing, impossible or future date", () => {
  for (const text of ["no date", "31 Feb 2026", "1 Mar 2027"])
    expect(parseReceipt([{ text, height: 10 }], today).date).toBe("2027-01-10");
  expect(parseReceipt([{ text: "Jan 2, 2027", height: 10 }], today).date).toBe("2027-01-02");
});

it("finds nothing in an unreadable picture", () => {
  expect(parseReceipt([], today)).toMatchObject({ name: null, amountsPaise: [] });
});

describe("two payments that look the same", () => {
  const later = new Date(today.getTime() + 1000);
  const reference = (texts: string[], now = today) =>
    parseReceipt(
      texts.map((text) => ({ text, height: 0 })),
      now,
    ).reference;
  const tea = ["Paid to", "Tea Stall", "₹20", "01 Jan 2027"];

  it("are told apart by their transaction ID", () => {
    const first = [...tea, "T2701011320551234567890"];
    const second = [...tea, "T2701011745121234567891"];
    expect(reference(first)).not.toBe(reference(second));
    expect(reference(first)).toBe(reference(first, later));
  });

  it("are told apart even when both show the same phone number first", () => {
    const shop = [...tea, "+919876543210", "919876543210"];
    expect(reference([...shop, "UTR: 512345678901"])).toBe("512345678901");
    expect(reference([...shop, "T2701011320551234567890"])).toBe("T2701011320551234567890");
  });

  it("are both allowed when no transaction ID can be read", () => {
    expect(reference(tea)).not.toBe(reference(tea, later));
    expect(reference([...tea, "919876543210"])).not.toBe(
      reference([...tea, "919876543210"], later),
    );
    expect(reference([])).not.toBe(reference([], later));
  });
});

it("gives one payment one private identity", () => {
  const key = generateVaultKey();
  const first = receiptSource(key, parseReceipt(receipt("R480", "480"), today));
  expect(first).toMatch(/^[0-9a-f]{64}$/);
  expect(receiptSource(key, parseReceipt(receipt("480", "Z480"), today))).toBe(first);
  expect(receiptSource(generateVaultKey(), parseReceipt(receipt("R480", "480"), today))).not.toBe(
    first,
  );
});
