import { Linking } from "react-native";
import { SUPPORT_EMAIL, writeToSupport } from "@/lib/support-email";

jest.mock("react-native", () => ({ Linking: { openURL: jest.fn() } }));
const openURL = jest.mocked(Linking.openURL);

it("keeps the whole message when it has spaces, lines and symbols", async () => {
  openURL.mockResolvedValueOnce(undefined);
  const body = "Hi,\r\n\r\nMy account: a+b&c@example.com";
  await expect(writeToSupport("Card Wallet: help?", body)).resolves.toBe(true);
  const [address, query = ""] = openURL.mock.calls[0]?.[0].split("?") ?? [];
  expect(address).toBe(`mailto:${SUPPORT_EMAIL}`);
  const [subject, text] = query.split("&").map((part) => decodeURIComponent(part.split("=")[1]!));
  expect(subject).toBe("Card Wallet: help?");
  expect(text).toBe(body);
});

it("says when the phone has no email app", async () => {
  openURL.mockRejectedValueOnce(new Error("No app"));
  await expect(writeToSupport("Help", "Hi")).resolves.toBe(false);
});
