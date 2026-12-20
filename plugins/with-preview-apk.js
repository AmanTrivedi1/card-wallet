const { withPlugins } = require("expo/config-plugins");

// Keep the default Android architectures for development and emulator testing.
module.exports = function withPreviewApk(config) {
  if (process.env.EAS_BUILD_PROFILE !== "preview") return config;

  return withPlugins(config, [
    [
      "expo-build-properties",
      {
        android: {
          buildArchs: ["arm64-v8a"],
          useLegacyPackaging: true,
          enableBundleCompression: true,
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
        },
      },
    ],
  ]);
};
