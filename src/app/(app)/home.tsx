import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { useAuth } from "@/features/auth/providers/auth-provider";

export default function HomeScreen() {
  const { signOut } = useAuth();
  const [error, setError] = useState<string>();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);
    setError(undefined);
    const result = await signOut();
    setIsSigningOut(false);

    if (!result.ok) {
      setError(result.error);
    }
  };

  return (
    <View className="flex-1 justify-center bg-background px-6">
      <Text className="text-center font-display text-display-md text-foreground">Your vault</Text>
      <Text className="mt-2 text-center font-body text-sm text-muted-foreground">
        Your secure wallet area starts here.
      </Text>
      {error ? <Notice className="mt-4" message={error} /> : null}
      <Button className="mt-8" title="Add a card" onPress={() => router.push("/cards/add")} />
      <Button
        className="mt-8"
        title="Sign out"
        loading={isSigningOut}
        onPress={() => void handleSignOut()}
      />
    </View>
  );
}
