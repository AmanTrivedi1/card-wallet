import { router } from "expo-router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { useSignOut } from "@/features/auth/hooks/use-sign-out";
import { useVaultUnlockForm } from "@/features/vault/hooks/use-vault-unlock-form";

export default function VaultUnlockScreen() {
  const { signOut, isSigningOut, signOutError } = useSignOut();
  const {
    control,
    submit,
    submitError,
    isSubmitting,
    canUnlockWithBiometrics,
    unlockWithFingerprint,
    isBiometricPending,
  } = useVaultUnlockForm();

  return (
    <FormScreen sensitive action={{ title: "Unlock", loading: isSubmitting, onPress: submit }}>
      <ScreenHeading
        className="my-space-2xl"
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

      {submitError ? <Notice className="mt-space-md" message={submitError} /> : null}

      <ScreenActions>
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
          onPress={() => router.navigate("/vault/recover")}
        />
        {signOutError ? <Notice message={signOutError} /> : null}
        <Button
          variant="link"
          title="Sign out"
          loading={isSigningOut}
          onPress={() => void signOut()}
        />
      </ScreenActions>
    </FormScreen>
  );
}
