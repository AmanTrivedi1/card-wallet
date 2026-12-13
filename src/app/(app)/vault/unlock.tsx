import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { ScreenActions } from "@/components/ui/screen-actions";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { useVaultUnlockForm } from "@/features/vault/hooks/use-vault-unlock-form";

export default function VaultUnlockScreen() {
  const { signOut } = useAuth();
  const {
    control,
    submit,
    submitError,
    isSubmitting,
    canUnlockWithBiometrics,
    unlockWithFingerprint,
    isBiometricPending,
  } = useVaultUnlockForm();

  // Offer the fingerprint prompt straight away, once per visit.
  const hasPromptedRef = useRef(false);
  useEffect(() => {
    if (canUnlockWithBiometrics && !hasPromptedRef.current) {
      hasPromptedRef.current = true;
      void unlockWithFingerprint();
    }
  }, [canUnlockWithBiometrics, unlockWithFingerprint]);

  return (
    <FormScreen>
      <ScreenHeading
        className="my-7"
        start="unlock your "
        accent="vault"
        subtitle="Your cards are encrypted on this phone."
      />

      <FormField control={control} name="passphrase" label="Vault passphrase">
        {(input) => (
          <Input
            type="password"
            {...input}
            accessibilityLabel="Vault passphrase"
            onSubmitEditing={() => void submit()}
            placeholder="Your vault passphrase"
          />
        )}
      </FormField>

      {submitError ? <Notice className="mt-4" message={submitError} /> : null}

      <ScreenActions>
        <Button title="Unlock" loading={isSubmitting} onPress={() => void submit()} />
        {canUnlockWithBiometrics ? (
          <Button
            variant="secondary"
            title="Use fingerprint"
            loading={isBiometricPending}
            onPress={() => void unlockWithFingerprint()}
          />
        ) : null}
        <Button
          variant="link"
          title="Forgot passphrase?"
          onPress={() => router.push("/vault/recover")}
        />
        <Button variant="link" title="Sign out" onPress={() => void signOut()} />
      </ScreenActions>
    </FormScreen>
  );
}
