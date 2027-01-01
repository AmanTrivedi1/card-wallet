const { AndroidConfig } = require("expo/config-plugins");

module.exports = function withBankSms(config) {
  if (process.env.EAS_BUILD_PROFILE !== "development") return config;

  return AndroidConfig.Permissions.withPermissions(config, ["android.permission.READ_SMS"]);
};
