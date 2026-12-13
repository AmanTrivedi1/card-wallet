import { router } from "expo-router";
import { View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/auth.constants";
import { AuthActions } from "@/features/auth/components/auth-actions";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthScreen } from "@/features/auth/components/auth-screen";
import { PasswordStrengthMeter } from "@/features/auth/components/password-strength-meter";
import { useSignUpForm } from "@/features/auth/hooks/use-sign-up-form";

export default function SignUpScreen() {
  const { control, setFocus, submit, submitError, isSubmitting, isConfirmationPending } =
    useSignUpForm();

  if (isConfirmationPending) {
    return (
      <AuthScreen>
        <BackButton fallback="/welcome" />
        <AuthHeading
          className="my-7"
          start="check your "
          accent="email"
          subtitle="Your account is not signed in yet."
        />
        <Notice
          message="If your address is eligible, you'll receive an email with the next steps to confirm your account."
          variant="success"
        />
        <AuthActions>
          <Button title="Back to Log in" onPress={() => router.replace("/login")} />
        </AuthActions>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen>
      <BackButton fallback="/welcome" />
      <AuthHeading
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

      <AuthActions className="pt-12 pb-0">
        <Button title="Continue" loading={isSubmitting} onPress={() => void submit()} />
        <AuthFooter prompt="Already a member?" action="Log in" href="/login" />
      </AuthActions>
    </AuthScreen>
  );
}
