import {
  fetchVault,
  insertVault,
  updateVaultPassphrase,
} from "@/features/vault/services/vault.service";

let mockResult: { data: unknown; error: unknown };
const mockWrite = jest.fn();

jest.mock("@/lib/supabase", () => {
  const builder: Record<string, unknown> = {};
  for (const method of ["select", "eq", "retry"]) builder[method] = () => builder;
  for (const method of ["insert", "update"])
    builder[method] = (row: unknown) => {
      mockWrite(row);
      return builder;
    };
  builder.single = async () => mockResult;
  builder.maybeSingle = async () => mockResult;
  return { supabase: { from: () => builder } };
});

const kdfParams = { salt: "salt", memoryKiB: 65_536, passes: 3, parallelism: 1 };
const wrapped = { ciphertext: "cipher", nonce: "nonce" };
const recovery = { ciphertext: "recovery-cipher", nonce: "recovery-nonce" };
const row = {
  user_id: "me",
  kdf: "argon2id-v1",
  kdf_params: kdfParams,
  wrapped_vault_key: "cipher",
  wrapped_vault_key_nonce: "nonce",
  recovery_wrapped_vault_key: "recovery-cipher",
  recovery_wrapped_vault_key_nonce: "recovery-nonce",
  key_version: 1,
};
const record = {
  userId: "me",
  kdf: "argon2id-v1",
  kdfParams,
  wrappedVaultKey: wrapped,
  recoveryWrappedVaultKey: recovery,
  keyVersion: 1,
};

it("reads a vault and tells a missing one from a failure", async () => {
  mockResult = { data: row, error: null };
  await expect(fetchVault("me")).resolves.toEqual(record);
  mockResult = { data: null, error: null };
  await expect(fetchVault("me")).resolves.toBeNull();
  mockResult = { data: null, error: new Error("offline") };
  await expect(fetchVault("me")).rejects.toThrow("offline");
});

it("rejects a malformed vault instead of unlocking with it", async () => {
  mockResult = { data: { ...row, kdf_params: { salt: "salt" } }, error: null };
  await expect(fetchVault("me")).rejects.toThrow();
});

it("saves wrapped keys only and leaves the recovery copy alone on a passphrase change", async () => {
  mockResult = { data: row, error: null };
  await insertVault({
    userId: "me",
    kdf: "argon2id-v1",
    kdfParams,
    wrappedVaultKey: wrapped,
    recoveryWrappedVaultKey: recovery,
  });
  const { key_version: _version, ...inserted } = row;
  expect(mockWrite).toHaveBeenLastCalledWith(inserted);

  await updateVaultPassphrase({ userId: "me", kdfParams, wrappedVaultKey: wrapped });
  expect(mockWrite).toHaveBeenLastCalledWith({
    kdf_params: kdfParams,
    wrapped_vault_key: "cipher",
    wrapped_vault_key_nonce: "nonce",
  });
});
