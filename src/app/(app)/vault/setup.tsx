import { View } from "react-native";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { ScreenActions } from "@/components/ui/screen-actions";
import { useSignOut } from "@/features/auth/hooks/use-sign-out";
import { StepTransition } from "@/components/ui/step-transition";
import { MIN_PASSPHRASE_LENGTH } from "@/features/vault/vault.constants";
import { RecoveryKeyCard } from "@/features/vault/components/recovery-key-card";
import { useVaultSetupForm } from "@/features/vault/hooks/use-vault-setup-form";

export default function VaultSetupScreen() {
  const { signOut, isSigningOut, signOutError } = useSignOut();
  const {
    step,
    control,
    setFocus,
    recoveryKey,
    continueToRecoveryKey,
    confirmAndCreate,
    backToPassphrase,
    submitError,
    isCreating,
  } = useVaultSetupForm();

  return (
    <StepTransition step={step === "recovery-key" ? 1 : 0}>
      {step === "recovery-key" ? (
        <FormScreen
          sensitive
          action={{
            title: "I’ve saved it · Create vault",
            loading: isCreating,
            onPress: confirmAndCreate,
          }}
        >
          <ScreenHeader
            className="mb-space-2xl"
            title="save your "
            accent="recovery key"
            subtitle="It’s the only way back into your vault if you forget your passphrase."
          />
          <RecoveryKeyCard recoveryKey={recoveryKey} />
          <Notice
            className="mt-space-md"
            message="Write it down and keep it somewhere safe and offline. We can’t show it again, and we can’t recover your cards without it."
          />
          {submitError ? <Notice className="mt-space-md" message={submitError} /> : null}

          <ScreenActions>
            <Button variant="link" title="Back" disabled={isCreating} onPress={backToPassphrase} />
          </ScreenActions>
        </FormScreen>
      ) : (
        <FormScreen sensitive action={{ title: "Continue", onPress: continueToRecoveryKey }}>
          <ScreenHeader
            className="mb-space-2xl"
            title="secure your "
            accent="vault"
            subtitle="Create a vault passphrase. It encrypts your cards on this phone, and we never see it."
          />

          <View className="gap-space-md">
            <FormField control={control} name="passphrase" label="Vault passphrase">
              {(input) => (
                <Input
                  type="password"
                  {...input}
                  accessibilityLabel="Vault passphrase"
                  autoComplete="new-password"
                  onSubmitEditing={() => setFocus("confirmation")}
                  placeholder={`At least ${MIN_PASSPHRASE_LENGTH} characters`}
                  returnKeyType="next"
                  submitBehavior="submit"
                />
              )}
            </FormField>
            <FormField control={control} name="confirmation" label="Confirm passphrase">
              {(input) => (
                <Input
                  type="password"
                  {...input}
                  accessibilityLabel="Confirm passphrase"
                  autoComplete="new-password"
                  onSubmitEditing={() => void continueToRecoveryKey()}
                  placeholder="Re-enter your passphrase"
                />
              )}
            </FormField>
          </View>

          <Notice
            className="mt-space-md"
            message="This is different from your login password. If you forget it and lose your recovery key, no one can recover your cards, not even us."
          />

          <ScreenActions>
            {signOutError ? <Notice message={signOutError} /> : null}
            <Button
              variant="link"
              title="Log out"
              loading={isSigningOut}
              onPress={() => void signOut()}
            />
          </ScreenActions>
        </FormScreen>
      )}
    </StepTransition>
  );
}
