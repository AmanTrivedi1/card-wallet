import { router } from "expo-router";
import { Controller } from "react-hook-form";
import { Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import {
  MIN_PASSWORD_LENGTH,
  PHONE_COUNTRY_CODE,
  PHONE_NUMBER_LENGTH,
} from "@/features/auth/auth.constants";
import { sanitizePhoneInput } from "@/features/auth/auth.utils";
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
              onSubmitEditing={() => setFocus("phoneNumber")}
              returnKeyType="next"
              submitBehavior="submit"
            />
          )}
        </FormField>

        <FormField control={control} name="phoneNumber" label="Mobile number">
          {(input) => (
            <View className="flex-row gap-2">
              <View className="h-13 w-18 items-center justify-center rounded-md border border-border bg-card">
                <Text className="font-body-semibold text-md text-foreground">
                  {PHONE_COUNTRY_CODE}
                </Text>
              </View>
              <Input
                {...input}
                accessibilityLabel="Mobile number"
                autoComplete="tel"
                className="flex-1"
                keyboardType="phone-pad"
                maxLength={PHONE_NUMBER_LENGTH}
                onChangeText={(value) => input.onChangeText(sanitizePhoneInput(value))}
                onSubmitEditing={() => setFocus("password")}
                placeholder="98765 43210"
                returnKeyType="next"
                submitBehavior="submit"
                textContentType="telephoneNumber"
              />
            </View>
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

      <Controller
        control={control}
        name="acceptedTerms"
        render={({ field, fieldState }) => (
          <>
            <Checkbox
              className="mt-5.5"
              checked={field.value}
              onPress={() => field.onChange(!field.value)}
            >
              I agree to the <Text className="text-accent underline">Terms</Text> and{" "}
              <Text className="text-accent underline">Privacy Policy</Text>
            </Checkbox>
            {fieldState.error?.message ? (
              <Notice className="mt-4" message={fieldState.error.message} />
            ) : null}
          </>
        )}
      />

      {submitError ? <Notice className="mt-4" message={submitError} /> : null}

      <AuthActions className="pt-12 pb-0">
        <Button title="Continue" loading={isSubmitting} onPress={() => void submit()} />
        <AuthFooter prompt="Already a member?" action="Log in" href="/login" />
      </AuthActions>
    </AuthScreen>
  );
}
