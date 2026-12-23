import { View } from "react-native";
import { router } from "expo-router";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { BackButton } from "@/components/ui/back-button";
import { FormScreen } from "@/components/ui/form-screen";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/auth.constants";
import { useResetPasswordForm } from "@/features/auth/hooks/use-reset-password-form";

export default function ResetPasswordScreen() {
  const { isRecoveryPending } = useAuth();
  const { control, setFocus, submit, submitError, isSubmitting } = useResetPasswordForm();

  if (!isRecoveryPending) {
    return (
      <FormScreen
        sensitive
        action={{ title: "Request a new link", onPress: () => router.replace("/forgot-password") }}
      >
        <BackButton fallback="/login" />
        <ScreenHeading
          className="my-space-2xl"
          start="recovery "
          accent="link"
          subtitle="Open a valid password recovery email to continue."
        />
        <Notice message="No active password recovery session was found." />
      </FormScreen>
    );
  }

  return (
    <FormScreen
      sensitive
      action={{ title: "Update password", loading: isSubmitting, onPress: submit }}
    >
      <BackButton fallback="/login" />
      <ScreenHeading
        className="my-space-2xl"
        start="choose a new "
        accent="password"
        subtitle={`Use at least ${MIN_PASSWORD_LENGTH} characters to protect your vault.`}
      />

      <View className="gap-space-md">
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

      {submitError ? <Notice className="mt-space-md" message={submitError} /> : null}
    </FormScreen>
  );
}
