import { LogOut } from "lucide-react-native";
import { Text, View } from "react-native";
import { Button } from "@/components/ui/button";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { FieldLabel } from "@/components/ui/field-label";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { SettingsRow } from "@/components/ui/settings-row";
import { AppearanceSheet } from "@/features/profile/components/appearance-sheet";
import { useAppearance } from "@/features/profile/hooks/use-appearance";
import { useProfile } from "@/features/profile/hooks/use-profile";
import { PROFILE_MESSAGES } from "@/features/profile/profile.messages";
import { UpdateBanner } from "@/features/releases/components/update-banner";

export default function ProfileScreen() {
  const appearance = useAppearance();
  const { mode, accent, customColor } = appearance.preference;
  const {
    fullName,
    initials,
    email,
    lockVault,
    isLogOutOpen,
    openLogOut,
    closeLogOut,
    logOut,
    isSigningOut,
    signOutError,
    versionLabel,
    updateLabel,
    copyUpdateId,
  } = useProfile();

  return (
    <Screen contentClassName="pt-6 pb-32">
      <View className="flex-row items-center gap-4 rounded-2xl border border-border bg-card p-5">
        <View className="size-16 items-center justify-center rounded-full border border-accent/50 bg-raised">
          <Text className="font-body-semibold text-lg text-accent">{initials}</Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text
            className="font-display text-display-sm tracking-display text-foreground"
            numberOfLines={1}
          >
            {fullName}
          </Text>
          <Text className="font-body text-sm text-muted-foreground" numberOfLines={1}>
            {email}
          </Text>
        </View>
      </View>
      <UpdateBanner />
      <FieldLabel className="mt-7 mb-3" label={PROFILE_MESSAGES.preferences} />
      <View className="overflow-hidden rounded-xl border border-border bg-card">
        <SettingsRow
          label={PROFILE_MESSAGES.appearance}
          onPress={appearance.open}
          value={`${PROFILE_MESSAGES.modes[mode]} · ${customColor ?? PROFILE_MESSAGES.accents[accent]}`}
        />
      </View>
      <FieldLabel className="mt-7 mb-3" label={PROFILE_MESSAGES.security} />
      <View className="overflow-hidden rounded-xl border border-border bg-card">
        <SettingsRow label={PROFILE_MESSAGES.lockVault} onPress={lockVault} />
        <SettingsRow
          hasDivider
          label={PROFILE_MESSAGES.autoLock}
          value={PROFILE_MESSAGES.autoLockValue}
        />
      </View>

      <Button
        className="mt-7"
        variant="destructive"
        icon={LogOut}
        title={PROFILE_MESSAGES.logOut}
        onPress={openLogOut}
        loading={isSigningOut}
      />
      {signOutError ? <Notice className="mt-4" message={signOutError} /> : null}
      <View className="mt-4 gap-1">
        <Text className="text-center font-body text-caption text-muted-foreground">
          {versionLabel}
        </Text>
        <Text
          accessibilityHint={copyUpdateId ? PROFILE_MESSAGES.copyUpdateHint : undefined}
          accessibilityLiveRegion="polite"
          onLongPress={copyUpdateId}
          className="text-center font-body text-caption text-muted-foreground"
        >
          {updateLabel}
        </Text>
      </View>

      <AppearanceSheet appearance={appearance} />
      <ConfirmSheet
        isOpen={isLogOutOpen}
        onClose={closeLogOut}
        onConfirm={logOut}
        icon={LogOut}
        title={
          <>
            {PROFILE_MESSAGES.logOutTitleStart}
            <Text className="font-display-italic text-accent">
              {PROFILE_MESSAGES.logOutTitleAccent}
            </Text>
            {PROFILE_MESSAGES.logOutTitleEnd}
          </>
        }
        message={PROFILE_MESSAGES.logOutBody}
        confirmLabel={PROFILE_MESSAGES.logOut}
        cancelLabel={PROFILE_MESSAGES.stayLoggedIn}
      />
    </Screen>
  );
}
