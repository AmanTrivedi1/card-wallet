import { router } from "expo-router";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { BackButton } from "@/components/ui/back-button";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { useForgotPasswordForm } from "@/features/auth/hooks/use-forgot-password-form";

export default function ForgotPasswordScreen() {
  const { control, submit, submitError, isSubmitting, isSent } = useForgotPasswordForm();

  return (
    <FormScreen
      action={
        isSent
          ? { title: "Back to Log in", onPress: () => router.replace("/login") }
          : { title: "Send recovery link", loading: isSubmitting, onPress: submit }
      }
    >
      <BackButton fallback="/login" />
      <ScreenHeading
        className="my-space-2xl"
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

      {submitError ? <Notice className="mt-space-md" message={submitError} /> : null}
      {isSent ? (
        <Notice
          className="mt-space-md"
          message="If an account exists for this address, you'll receive an email with a recovery link. Your password has not changed yet."
          variant="success"
        />
      ) : null}
    </FormScreen>
  );
}
