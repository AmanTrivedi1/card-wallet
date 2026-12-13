import { Link } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { BackButton } from "@/components/ui/back-button";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { AuthHeading } from "@/features/auth/components/auth-heading";
import { AuthScreen } from "@/features/auth/components/auth-screen";
import { useLoginForm } from "@/features/auth/hooks/use-login-form";

export default function LoginScreen() {
  const { control, setFocus, submit, submitError, isSubmitting } = useLoginForm();

  return (
    <AuthScreen>
      <BackButton fallback="/welcome" />
      <AuthHeading
        className="my-7"
        start="welcome "
        accent="back"
        subtitle="Log in to unlock your vault."
      />

      <View className="gap-4">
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
          {(input) => <Input type="password" {...input} onSubmitEditing={() => void submit()} />}
        </FormField>
      </View>

      <View className="mt-2 self-end py-1">
        <Link href="/forgot-password" asChild>
          <Pressable accessibilityRole="link" hitSlop={4}>
            <Text className="font-body-semibold text-caption text-accent">Forgot password?</Text>
          </Pressable>
        </Link>
      </View>

      {submitError ? <Notice className="mt-4" message={submitError} /> : null}

      <Button
        className="mt-6"
        title="Log in"
        loading={isSubmitting}
        onPress={() => void submit()}
      />

      <AuthFooter
        className="mt-auto pt-7"
        prompt="New here?"
        action="Create an account"
        href="/signup"
      />
    </AuthScreen>
  );
}
