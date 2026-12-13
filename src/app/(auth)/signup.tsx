import { router } from "expo-router";
import { View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { FormScreen } from "@/components/ui/form-screen";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { ScreenActions } from "@/components/ui/screen-actions";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/auth.constants";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { PasswordStrengthMeter } from "@/features/auth/components/password-strength-meter";
import { useSignUpForm } from "@/features/auth/hooks/use-sign-up-form";

export default function SignUpScreen() {
  const { control, setFocus, submit, submitError, isSubmitting, isConfirmationPending } =
    useSignUpForm();

  if (isConfirmationPending) {
    return (
      <FormScreen>
        <BackButton fallback="/welcome" />
        <ScreenHeading
          className="my-7"
          start="check your "
          accent="email"
          subtitle="Your account is not signed in yet."
        />
        <Notice
          message="If your address is eligible, you'll receive an email with the next steps to confirm your account."
          variant="success"
        />
        <ScreenActions>
          <Button title="Back to Log in" onPress={() => router.replace("/login")} />
        </ScreenActions>
      </FormScreen>
    );
  }

  return (
    <FormScreen>
      <BackButton fallback="/welcome" />
      <ScreenHeading
        className="my-7"
        start="create your "
        accent="vault"
        subtitle="Takes less than a minute."
      />

      <View className="gap-4">
        <FormField control={control} name="fullName" label="Full name">
          {(input) => (
            <Input
              {...input}
              accessibilityLabel="Full name"
              autoCapitalize="words"
              autoComplete="name"
              onSubmitEditing={() => setFocus("email")}
              placeholder="Your full name"
              returnKeyType="next"
              submitBehavior="submit"
              textContentType="name"
            />
          )}
        </FormField>

        <FormField control={control} name="email" label="Email">
          {(input) => (
            <Input
              type="email"
              {...input}
              onSubmitEditing={() => setFocus("password")}
              returnKeyType="next"
              submitBehavior="submit"
            />
          )}
        </FormField>

        <FormField control={control} name="password" label="Password">
          {(input) => (
            <>
              <Input
                type="password"
                {...input}
                autoComplete="new-password"
                placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                textContentType="newPassword"
              />
              <PasswordStrengthMeter password={input.value} />
            </>
          )}
        </FormField>
      </View>

      {submitError ? <Notice className="mt-4" message={submitError} /> : null}

      <ScreenActions className="pt-12 pb-0">
        <Button title="Continue" loading={isSubmitting} onPress={() => void submit()} />
        <AuthFooter prompt="Already a member?" action="Log in" href="/login" />
      </ScreenActions>
    </FormScreen>
  );
}
