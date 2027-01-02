import { router } from "expo-router";
import { Text, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { Screen } from "@/components/ui/screen";
import { LogOut, Pencil } from "lucide-react-native";
import { IconButton } from "@/components/ui/icon-button";
import { AccentText } from "@/components/ui/accent-text";
import { FieldLabel } from "@/components/ui/field-label";
import { openPrivacyPolicy } from "@/lib/privacy-policy";
import { SettingsRow } from "@/components/ui/settings-row";
import { ConfirmSheet } from "@/components/ui/confirm-sheet";
import { useIsAdmin } from "@/features/admin/hooks/use-admin";
import { ADMIN_MESSAGES } from "@/features/admin/admin.messages";
import { useProfile } from "@/features/profile/hooks/use-profile";
import { EdgeLight } from "@/features/admin/components/edge-light";
import { useNameForm } from "@/features/profile/hooks/use-name-form";
import { NameSheet } from "@/features/profile/components/name-sheet";
import { PROFILE_MESSAGES } from "@/features/profile/profile.messages";
import { useAppearance } from "@/features/profile/hooks/use-appearance";
import { GMAIL_MESSAGES } from "@/features/statements/statements.messages";
import { useGmailConnection } from "@/features/statements/hooks/use-gmail";
import { UpdateBanner } from "@/features/releases/components/update-banner";
import { AppearanceSheet } from "@/features/profile/components/appearance-sheet";
import { NOTIFICATION_MESSAGES } from "@/features/split/notifications/notifications.messages";
import { NotificationsSheet } from "@/features/split/notifications/components/notifications-sheet";
import { useNotificationsSheet } from "@/features/split/notifications/hooks/use-notifications-sheet";

export default function ProfileScreen() {
  const appearance = useAppearance();
  const notifications = useNotificationsSheet();
  const gmail = useGmailConnection();
  const isAdmin = useIsAdmin();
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
  const nameForm = useNameForm(fullName);

  return (
    <Screen contentClassName="pb-tab-bar">
      <Card variant="summary" className="flex-row items-center gap-space-md">
        <View className="size-16 items-center justify-center rounded-full border border-accent/50 bg-raised">
          <Text className="type-item text-accent">{initials}</Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text accessibilityRole="header" className="type-title text-foreground" numberOfLines={1}>
            {fullName}
          </Text>
          <Text className="type-description text-muted-foreground" numberOfLines={1}>
            {email}
          </Text>
        </View>
        <IconButton
          icon={Pencil}
          label={PROFILE_MESSAGES.editName}
          variant="square"
          onPress={nameForm.open}
        />
      </Card>
      <NameSheet form={nameForm} />
      <UpdateBanner />
      <FieldLabel className="mt-space-2xl mb-space-sm" label={PROFILE_MESSAGES.preferences} />
      <Card variant="flush">
        <SettingsRow
          label={PROFILE_MESSAGES.appearance}
          onPress={appearance.open}
          value={`${PROFILE_MESSAGES.modes[mode]} · ${customColor ?? PROFILE_MESSAGES.accents[accent]}`}
        />
        <SettingsRow
          hasDivider
          label={NOTIFICATION_MESSAGES.title}
          onPress={notifications.open}
          value={notifications.isBlocked ? NOTIFICATION_MESSAGES.off : NOTIFICATION_MESSAGES.on}
        />
        <SettingsRow
          hasDivider
          label={GMAIL_MESSAGES.setting}
          onPress={gmail.open}
          value={gmail.connection ? GMAIL_MESSAGES.on : GMAIL_MESSAGES.off}
        />
      </Card>
      <FieldLabel className="mt-space-2xl mb-space-sm" label={PROFILE_MESSAGES.security} />
      <Card variant="flush">
        <SettingsRow label={PROFILE_MESSAGES.lockVault} onPress={lockVault} />
        <SettingsRow
          hasDivider
          label={PROFILE_MESSAGES.autoLock}
          value={PROFILE_MESSAGES.autoLockValue}
        />
        <SettingsRow
          hasDivider
          opensBrowser
          label={PROFILE_MESSAGES.privacyPolicy}
          onPress={openPrivacyPolicy}
        />
      </Card>
      {isAdmin ? (
        <>
          <FieldLabel className="mt-space-2xl mb-space-sm" label={ADMIN_MESSAGES.section} />
          <EdgeLight>
            <Card variant="flush">
              <SettingsRow
                label={ADMIN_MESSAGES.row}
                description={ADMIN_MESSAGES.rowHint}
                onPress={() => router.navigate("/admin/home")}
              />
            </Card>
          </EdgeLight>
        </>
      ) : null}

      <Button
        className="mt-space-2xl"
        variant="destructive"
        icon={LogOut}
        title={PROFILE_MESSAGES.logOut}
        onPress={openLogOut}
        loading={isSigningOut}
      />
      {signOutError ? <Notice className="mt-space-md" message={signOutError} /> : null}
      <View className="mt-space-md gap-space-2xs">
        <Text className="text-center type-caption text-muted-foreground">{versionLabel}</Text>
        <Text
          accessibilityHint={copyUpdateId ? PROFILE_MESSAGES.copyUpdateHint : undefined}
          accessibilityLiveRegion="polite"
          onLongPress={copyUpdateId}
          className="text-center type-caption text-muted-foreground"
        >
          {updateLabel}
        </Text>
      </View>
      <Text className="mt-auto -mb-space-4xl pt-space-xl text-center type-caption text-muted-foreground">
        {PROFILE_MESSAGES.madeWithLove}
      </Text>

      <AppearanceSheet appearance={appearance} />
      <NotificationsSheet notifications={notifications} />
      <ConfirmSheet
        isOpen={isLogOutOpen}
        onClose={closeLogOut}
        onConfirm={logOut}
        icon={LogOut}
        title={
          <>
            {PROFILE_MESSAGES.logOutTitleStart}
            <AccentText>{PROFILE_MESSAGES.logOutTitleAccent}</AccentText>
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
