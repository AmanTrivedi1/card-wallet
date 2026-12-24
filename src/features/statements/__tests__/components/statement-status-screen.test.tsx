import { StatementStatusScreen } from "@/features/statements/components/statement-status-screen";
import { StatementDetailsSkeleton } from "@/features/statements/components/statement-details-skeleton";

jest.mock("@/lib/supabase", () => ({}));
jest.mock("lucide-react-native", () => ({}));

const onRetry = jest.fn();

it("shows the skeleton only while the statement is loading", () => {
  expect(StatementStatusScreen({ status: "loading", onRetry }).type).toBe(StatementDetailsSkeleton);
  for (const status of ["error", "missing", "unreadable"] as const)
    expect(StatementStatusScreen({ status, onRetry }).type).not.toBe(StatementDetailsSkeleton);
});
