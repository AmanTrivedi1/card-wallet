import { supabase } from "@/lib/supabase";
import { useSplitRealtime } from "@/features/split/shared/use-split-realtime";

const mockInvalidate = jest.fn();
const mockIsFetching = jest.fn();
let mockUser: { id: string } | null;
let mockCleanup: (() => void) | undefined;
let mockRefresh: () => void;
let mockStatus: (status: string) => void;

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useEffect: (effect: () => (() => void) | undefined) => {
    mockCleanup = effect();
  },
}));
jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mockInvalidate, isFetching: mockIsFetching }),
}));
jest.mock("@/features/split/shared/use-split-user", () => ({ useSplitUser: () => mockUser }));
jest.mock("@/lib/supabase", () => ({
  supabase: { channel: jest.fn(() => mockChannel), removeChannel: jest.fn() },
}));

const mockChannel = {
  on: jest.fn().mockImplementation((_type, _filter, refresh) => {
    mockRefresh = refresh;
    return mockChannel;
  }),
  subscribe: jest.fn().mockImplementation((status) => {
    mockStatus = status;
    return mockChannel;
  }),
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockIsFetching.mockReturnValue(0);
  mockUser = { id: "alice" };
});

afterEach(() => {
  mockCleanup?.();
  jest.useRealTimers();
});

it("refreshes only the current user's Split data once per burst and again on reconnect", () => {
  useSplitRealtime();
  expect(supabase.channel).toHaveBeenCalledWith("split:alice", { config: { private: true } });
  expect(mockChannel.on).toHaveBeenCalledWith(
    "broadcast",
    { event: "changed" },
    expect.any(Function),
  );
  mockRefresh();
  mockRefresh();
  jest.runOnlyPendingTimers();
  expect(mockInvalidate).toHaveBeenCalledTimes(1);
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: ["split", "alice"] });
  mockStatus("SUBSCRIBED");
  jest.runOnlyPendingTimers();
  expect(mockInvalidate).toHaveBeenCalledTimes(2);
});

it("waits for a running reload, then still reloads for the change", () => {
  useSplitRealtime();
  mockIsFetching.mockReturnValueOnce(3);
  mockRefresh();
  jest.runOnlyPendingTimers();
  expect(mockInvalidate).not.toHaveBeenCalled();
  jest.runOnlyPendingTimers();
  expect(mockInvalidate).toHaveBeenCalledTimes(1);
});

it("cancels scheduled and late refreshes and stays disconnected while locked", () => {
  useSplitRealtime();
  mockRefresh();
  mockCleanup?.();
  mockUser = null;
  useSplitRealtime();
  mockStatus("SUBSCRIBED");
  jest.runOnlyPendingTimers();
  expect(supabase.removeChannel).toHaveBeenCalledWith(mockChannel);
  expect(supabase.channel).toHaveBeenCalledTimes(1);
  expect(mockInvalidate).not.toHaveBeenCalled();
});
