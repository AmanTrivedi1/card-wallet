import { Link } from "expo-router";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Pressable, Text, View } from "react-native";
import { FormField } from "@/components/ui/form-field";
import { BackButton } from "@/components/ui/back-button";
import { FormScreen } from "@/components/ui/form-screen";
import { ScreenHeading } from "@/components/ui/screen-heading";
import { AuthFooter } from "@/features/auth/components/auth-footer";
import { useLoginForm } from "@/features/auth/hooks/use-login-form";

export default function LoginScreen() {
  const { control, setFocus, submit, submitError, isSubmitting } = useLoginForm();

  return (
    <FormScreen sensitive action={{ title: "Log in", loading: isSubmitting, onPress: submit }}>
      <BackButton fallback="/welcome" />
      <ScreenHeading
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

      <AuthFooter
        className="mt-auto pt-7"
        prompt="New here?"
        action="Create an account"
        href="/signup"
      />
    </FormScreen>
  );
}
