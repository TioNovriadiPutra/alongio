const appJson = require("./app.json");

const appEnv = (
  process.env.APP_ENV ??
  process.env.EAS_BUILD_PROFILE ??
  "development"
).toLowerCase();
const isProd = appEnv === "prod" || appEnv === "production";

module.exports = {
  ...appJson,
  expo: {
    ...appJson.expo,
    name: isProd ? "Alongio" : "Alongio (Dev)",
    android: {
      ...appJson.expo.android,
      googleServicesFile:
        process.env.GOOGLE_SERVICES_JSON ?? "./google-services.json",
    },
  },
};
