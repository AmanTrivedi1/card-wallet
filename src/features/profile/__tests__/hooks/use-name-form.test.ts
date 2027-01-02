import { toast } from "@/lib/toast";
import { useNameForm } from "@/features/profile/hooks/use-name-form";

const mockUpdateName = jest.fn();
const mockReset = jest.fn();
const mockSetters: jest.Mock[] = [];

jest.mock("@/lib/toast", () => ({ toast: { add: jest.fn() } }));
jest.mock("@/features/auth/hooks/use-auth", () => ({
  useAuth: () => ({ updateName: mockUpdateName }),
}));
jest.mock("react-hook-form", () => ({
  useForm: () => ({
    formState: { isDirty: true, isSubmitting: false },
    handleSubmit: (save: (values: object) => unknown) => () => save({ fullName: "Priya Verma" }),
    reset: mockReset,
  }),
}));
jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useState: (value: unknown) => {
    const setter = jest.fn();
    mockSetters.push(setter);
    return [value, setter];
  },
}));

const settle = () => new Promise(setImmediate);

beforeEach(() => {
  jest.clearAllMocks();
  mockSetters.length = 0;
});

it("closes and confirms after the name is saved", async () => {
  mockUpdateName.mockResolvedValue({ ok: true, data: null });
  const { submit } = useNameForm("Priya Shah");
  const [setIsOpen] = mockSetters;
  submit();
  await settle();
  expect(mockUpdateName).toHaveBeenCalledWith("Priya Verma");
  expect(setIsOpen).toHaveBeenCalledWith(false);
  expect(toast.add).toHaveBeenCalledWith({ title: "Name changed" });
});

it("stays open and says why when the name is not saved", async () => {
  mockUpdateName.mockResolvedValue({ ok: false, error: "Couldn’t change your name. Try again." });
  const { submit } = useNameForm("Priya Shah");
  const [setIsOpen, setError] = mockSetters;
  submit();
  await settle();
  expect(setError).toHaveBeenLastCalledWith("Couldn’t change your name. Try again.");
  expect(setIsOpen).not.toHaveBeenCalled();
  expect(toast.add).not.toHaveBeenCalled();
});

it("starts from the current name each time it opens", () => {
  useNameForm("Priya Shah").open();
  expect(mockReset).toHaveBeenCalledWith({ fullName: "Priya Shah" });
});
