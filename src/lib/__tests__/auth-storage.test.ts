import { authStorage } from "@/lib/auth-storage";

const mockStore = new Map<string, string>();
let mockUuid = 0;

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStore.delete(key);
  }),
}));

jest.mock("expo-crypto", () => ({
  randomUUID: () => `uuid-${++mockUuid}`,
}));

const KEY = "sb-test-auth-token";

beforeEach(() => {
  mockStore.clear();
});

describe("authStorage (native)", () => {
  it("returns null when nothing is saved", async () => {
    expect(await authStorage.getItem(KEY)).toBeNull();
  });

  it("round-trips a value larger than one chunk", async () => {
    const value = "x".repeat(2000);
    await authStorage.setItem(KEY, value);
    expect(await authStorage.getItem(KEY)).toBe(value);
    expect(mockStore.size).toBe(5);
  });

  it("never splits an emoji (surrogate pair) across chunks", async () => {
    const value = `${"a".repeat(511)}😀${"b".repeat(10)}`;
    await authStorage.setItem(KEY, value);

    expect(await authStorage.getItem(KEY)).toBe(value);
  });

  it("deletes the previous chunks when overwriting", async () => {
    await authStorage.setItem(KEY, "x".repeat(2000));
    await authStorage.setItem(KEY, "short");

    expect(await authStorage.getItem(KEY)).toBe("short");
    expect(mockStore.size).toBe(2);
  });

  it("removes every chunk and the manifest", async () => {
    await authStorage.setItem(KEY, "x".repeat(2000));
    await authStorage.removeItem(KEY);

    expect(mockStore.size).toBe(0);
    expect(await authStorage.getItem(KEY)).toBeNull();
  });

  it("throws when a chunk is missing", async () => {
    await authStorage.setItem(KEY, "x".repeat(2000));
    const chunkKey = [...mockStore.keys()].find((key) => key.endsWith(".1"));
    mockStore.delete(chunkKey!);

    await expect(authStorage.getItem(KEY)).rejects.toThrow("incomplete");
  });

  it("rejects keys with unexpected characters", async () => {
    await expect(authStorage.getItem("bad key!")).rejects.toThrow("unsupported");
  });
});
