---
name: build-release
description: Card Wallet rules for dependencies, native configuration, EAS builds, OTA updates and releases. Use when adding, removing or upgrading packages, changing app.json, eas.json, plugins, permissions or native modules, preparing an Android build or OTA update, publishing a release row, or changing CI and environment variables.
---

# Build and release

**Covers:** packages, native configuration, builds, updates, releases, CI.
**Elsewhere:** Expo API docs rule in [react-native-development](../react-native-development/SKILL.md#expo-apis). Database steps in [supabase-backend](../supabase-backend/SKILL.md). Release flow in the [architecture guide](../../../docs/architecture/architecture.md#android-preview-updates). Development build steps in [auth-setup.md](../../../docs/auth-setup.md#development-build).

## Must

### Approval

- Start a build, publish an OTA update, deploy or release only when the user asks for that action. Prepare the command and explain its effect instead.
- Ask before adding, removing or upgrading a dependency.

### Dependencies

- Check existing packages, Expo modules and installed skills first. Prefer Expo modules over third-party libraries.
- Install with `npx expo install <package>`, which picks an SDK-compatible version. The project uses npm. Development-only tools go in `devDependencies` with `npm install -D`.
- Check compatibility, maintenance, licence, known vulnerabilities and native impact before proposing one.
- Never run `npm audit fix --force`. It can downgrade Expo. Judge each advisory by whether the affected code ships in the app.

### Native code

- Treat `ios/` and `android/` as generated, even when present. Configure native behavior in `app.json` and config plugins.
- Build Android with EAS in the cloud. Do not build locally on Windows.
- Test native modules in a compatible development build. Expo Go is not enough.

### Updates and releases

- A change in native code, permissions, plugins or the SDK needs a new build. Pure JavaScript and assets can ship over the air.
- The runtime version follows the app version. Raise the app version when native compatibility changes. Never raise it on a bundle that needs newer native modules.
- Match the OTA channel, environment and runtime to the installed build.
- Publish updates from `main` with the `Send update` workflow, so only pushed and checked code reaches people.
- Keep the Android package name and signing key unchanged.
- Test the signed preview APK on an ARM64 phone, including offline start, unlock, camera, NFC and PDF import, before publishing its GitHub release. Tag it `v<version>-<build>` and attach the APK, because the app reads both from there.
- Apply required migrations and functions before releasing an app that needs them. Keep older installed versions working.
- Regenerate the PDF host with `npm run build:pdf-host`. Never edit the generated file.

### Environment

- EAS builds read EAS environment variables, not `.env`. Restart Metro after changing `.env`.

## Prefer

- Grouping native changes and Expo upgrades into one planned build.
- `npx expo-doctor` after dependency work, and `npx expo install --check` before `--fix`.

## Avoid

- Editing `android/` to fix a build.
- Publishing an update to test it.
- Upgrading packages inside an unrelated change.

```bash
npx expo install <package>                                          # add a compatible package
npx eas-cli@latest build --profile development --platform android   # only when requested
```

## Verify

- [ ] Said whether the change needs a new build, an OTA update, a migration or a deploy, and in which order.
- [ ] Checked the lock file for unrelated version changes.
- [ ] `npx expo-doctor` shows no new problem.
- [ ] Channel, environment, runtime and version match the target build.
- [ ] Nothing was published, deployed or built without a request.
