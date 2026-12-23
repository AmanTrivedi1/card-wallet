import { View } from "react-native";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { BackButton } from "@/components/ui/back-button";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { MIN_PASSPHRASE_LENGTH } from "@/features/vault/vault.constants";
import { useVaultRecoveryForm } from "@/features/vault/hooks/use-vault-recovery-form";

export default function VaultRecoverScreen() {
  const {
    step,
    recoveryControl,
    passphraseControl,
    setPassphraseFocus,
    submitRecoveryKey,
    submitNewPassphrase,
    isResetting,
    submitError,
    backToRecoveryKey,
  } = useVaultRecoveryForm();

  if (step === "new-passphrase") {
    return (
      <FormScreen
        sensitive
        action={{
          title: "Save passphrase · Unlock",
          loading: isResetting,
          onPress: submitNewPassphrase,
        }}
      >
        <ScreenHeading
          className="my-space-2xl"
          start="choose a new "
          accent="passphrase"
          subtitle="Your cards stay exactly as they are, and your recovery key keeps working."
        />

        <View className="gap-space-md">
          <FormField control={passphraseControl} name="passphrase" label="New passphrase">
            {(input) => (
              <Input
                type="password"
                {...input}
                accessibilityLabel="New passphrase"
                autoComplete="new-password"
                onSubmitEditing={() => setPassphraseFocus("confirmation")}
                placeholder={`At least ${MIN_PASSPHRASE_LENGTH} characters`}
                returnKeyType="next"
                submitBehavior="submit"
              />
            )}
          </FormField>
          <FormField control={passphraseControl} name="confirmation" label="Confirm passphrase">
            {(input) => (
              <Input
                type="password"
                {...input}
                accessibilityLabel="Confirm passphrase"
                autoComplete="new-password"
                onSubmitEditing={() => void submitNewPassphrase()}
                placeholder="Re-enter your passphrase"
              />
            )}
          </FormField>
        </View>

        {submitError ? <Notice className="mt-space-md" message={submitError} /> : null}

        <ScreenActions>
          <Button variant="link" title="Back" disabled={isResetting} onPress={backToRecoveryKey} />
        </ScreenActions>
      </FormScreen>
    );
  }

  return (
    <FormScreen sensitive action={{ title: "Continue", onPress: submitRecoveryKey }}>
      <BackButton fallback="/vault/unlock" />
      <ScreenHeading
        className="my-space-2xl"
        start="use your "
        accent="recovery key"
        subtitle="Enter the recovery key you saved when you created your vault."
      />

      <FormField control={recoveryControl} name="recoveryKey" label="Recovery key">
        {(input) => (
          <Input
            {...input}
            accessibilityLabel="Recovery key"
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect={false}
            onSubmitEditing={() => void submitRecoveryKey()}
            placeholder="ABCD-EFGH-IJKL-…"
          />
        )}
      </FormField>

      {submitError ? <Notice className="mt-space-md" message={submitError} /> : null}
    </FormScreen>
  );
}
