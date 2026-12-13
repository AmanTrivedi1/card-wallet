import { router } from "expo-router";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { AuthActions } from "@/features/auth/components/auth-actions";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthScreen } from "@/features/auth/components/auth-screen";
import { useForgotPasswordForm } from "@/features/auth/hooks/use-forgot-password-form";

export default function ForgotPasswordScreen() {
  const { control, submit, submitError, isSubmitting, isSent } = useForgotPasswordForm();

  return (
    <AuthScreen>
      <BackButton fallback="/login" />
      <AuthHeading
        className="my-7"
        start="reset your "
        accent="password"
        subtitle="We'll send you a secure recovery link."
      />

      <FormField control={control} name="email" label="Email">
        {(input) => (
          <Input
            type="email"
            {...input}
            editable={!isSent}
            onSubmitEditing={() => void submit()}
            returnKeyType="done"
          />
        )}
      </FormField>

      {submitError ? <Notice className="mt-4" message={submitError} /> : null}
      {isSent ? (
        <Notice
          className="mt-4"
          message="If an account exists for this address, you'll receive an email with a recovery link. Your password has not changed yet."
          variant="success"
        />
      ) : null}

      <AuthActions>
        {isSent ? (
          <Button title="Back to Log in" onPress={() => router.replace("/login")} />
        ) : (
          <Button title="Send recovery link" loading={isSubmitting} onPress={() => void submit()} />
        )}
      </AuthActions>
    </AuthScreen>
  );
}
