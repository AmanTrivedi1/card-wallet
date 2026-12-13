import { router } from "expo-router";
import { View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/auth.constants";
import { AuthActions } from "@/features/auth/components/auth-actions";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthScreen } from "@/features/auth/components/auth-screen";
import { useResetPasswordForm } from "@/features/auth/hooks/use-reset-password-form";
import { useAuth } from "@/features/auth/providers/auth-provider";

export default function ResetPasswordScreen() {
  const { isRecoveryPending } = useAuth();
  const { control, setFocus, submit, submitError, isSubmitting } = useResetPasswordForm();

  if (!isRecoveryPending) {
    return (
      <AuthScreen>
        <BackButton fallback="/login" />
        <AuthHeading
          className="my-7"
          start="recovery "
          accent="link"
          subtitle="Open a valid password recovery email to continue."
        />
        <Notice message="No active password recovery session was found." />
        <AuthActions>
          <Button title="Request a new link" onPress={() => router.replace("/forgot-password")} />
        </AuthActions>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen>
      <BackButton fallback="/login" />
      <AuthHeading
        className="my-7"
        start="choose a new "
        accent="password"
        subtitle={`Use at least ${MIN_PASSWORD_LENGTH} characters to protect your vault.`}
      />

      <View className="gap-4">
        <FormField control={control} name="password" label="New password">
          {(input) => (
            <Input
              type="password"
              {...input}
              autoComplete="new-password"
              onSubmitEditing={() => setFocus("confirmation")}
              placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
              returnKeyType="next"
              submitBehavior="submit"
            />
          )}
        </FormField>
        <FormField control={control} name="confirmation" label="Confirm password">
          {(input) => (
            <Input
              type="password"
              {...input}
              accessibilityLabel="Confirm password"
              autoComplete="new-password"
              onSubmitEditing={() => void submit()}
              placeholder="Re-enter your password"
            />
          )}
        </FormField>
      </View>

      {submitError ? <Notice className="mt-4" message={submitError} /> : null}

      <AuthActions>
        <Button title="Update password" loading={isSubmitting} onPress={() => void submit()} />
      </AuthActions>
    </AuthScreen>
  );
}
