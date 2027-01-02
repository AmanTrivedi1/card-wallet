import { getAccessRefusal, isOffline, subscribeToConnection, trackedFetch } from "@/lib/connection";

const server = jest.spyOn(globalThis, "fetch");
const reach = (status = 200) => server.mockResolvedValueOnce({ status } as Response);
const lose = () => server.mockRejectedValueOnce(new TypeError("Network request failed"));

afterEach(async () => {
  reach();
  await trackedFetch("https://example.com");
});

it("is offline only while the server cannot be reached", async () => {
  lose();
  await expect(trackedFetch("https://example.com")).rejects.toThrow("Network request failed");
  expect(isOffline()).toBe(true);
  reach();
  await trackedFetch("https://example.com");
  expect(isOffline()).toBe(false);
});

it("does not call a server error offline", async () => {
  lose();
  await expect(trackedFetch("https://example.com")).rejects.toThrow();
  reach(500);
  await trackedFetch("https://example.com");
  expect(isOffline()).toBe(false);
});

it("ignores a request the app cancelled itself", async () => {
  const controller = new AbortController();
  controller.abort();
  lose();
  const request = trackedFetch("https://example.com", { signal: controller.signal });
  await expect(request).rejects.toThrow();
  expect(isOffline()).toBe(false);
});

it("tells listeners only when the connection changes", async () => {
  const listener = jest.fn();
  const unsubscribe = subscribeToConnection(listener);
  lose();
  lose();
  await expect(trackedFetch("https://example.com")).rejects.toThrow();
  await expect(trackedFetch("https://example.com")).rejects.toThrow();
  expect(listener).toHaveBeenCalledTimes(1);
  unsubscribe();
  reach();
  await trackedFetch("https://example.com");
  expect(listener).toHaveBeenCalledTimes(1);
});

it("refuses access until a data request is allowed again", async () => {
  const data = "https://example.com/rest/v1/payment_cards";
  reach(451);
  await trackedFetch(data);
  expect(getAccessRefusal()).toBe("blocked");
  reach(418);
  await trackedFetch(data);
  reach();
  await trackedFetch("https://example.com/auth/v1/token");
  lose();
  await expect(trackedFetch(data)).rejects.toThrow();
  expect(getAccessRefusal()).toBe("appPaused");
  reach();
  await trackedFetch(data);
  expect(getAccessRefusal()).toBeNull();
});
