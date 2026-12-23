import { View } from "react-native";
import { router } from "expo-router";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { FormField } from "@/components/ui/form-field";
import { BackButton } from "@/components/ui/back-button";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenActions } from "@/components/ui/screen-actions";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { MIN_PASSWORD_LENGTH } from "@/features/auth/auth.constants";
import { useSignUpForm } from "@/features/auth/hooks/use-sign-up-form";
import { PasswordStrengthMeter } from "@/features/auth/components/password-strength-meter";

export default function SignUpScreen() {
  const { control, setFocus, submit, submitError, isSubmitting, isConfirmationPending } =
    useSignUpForm();

  if (isConfirmationPending) {
    return (
      <FormScreen
        sensitive
        action={{ title: "Back to Log in", onPress: () => router.replace("/login") }}
      >
        <BackButton fallback="/welcome" />
        <ScreenHeading
          className="my-space-2xl"
          start="check your "
          accent="email"
          subtitle="Your account is not signed in yet."
        />
        <Notice
          message="If your address is eligible, you'll receive an email with the next steps to confirm your account."
          variant="success"
        />
      </FormScreen>
    );
  }

  return (
    <FormScreen sensitive action={{ title: "Continue", loading: isSubmitting, onPress: submit }}>
      <BackButton fallback="/welcome" />
      <ScreenHeading
        className="my-space-2xl"
        start="create your "
        accent="vault"
        subtitle="Takes less than a minute."
      />

      <View className="gap-space-md">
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

      {submitError ? <Notice className="mt-space-md" message={submitError} /> : null}

      <ScreenActions className="pt-space-5xl pb-0">
        <AuthFooter prompt="Already a member?" action="Log in" href="/login" />
      </ScreenActions>
    </FormScreen>
  );
}
