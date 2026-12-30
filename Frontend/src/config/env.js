// Single source of truth for build-time configuration.
// Never read import.meta.env directly outside this file — add new
// VITE_* variables here so the rest of the app has one place to look.

const env = {
  appEnv: import.meta.env.VITE_APP_ENV ?? import.meta.env.MODE,
  apiBaseUrl: import.meta.env.VITE_FARMER_API_URL ?? import.meta.env.VITE_API_BASE_URL ?? '',
  socketBaseUrl: import.meta.env.VITE_FARMER_API_URL
    ? new URL(import.meta.env.VITE_FARMER_API_URL).origin
    : import.meta.env.VITE_API_BASE_URL
      ? new URL(import.meta.env.VITE_API_BASE_URL).origin
      : '',
  siteUrl: import.meta.env.VITE_SITE_URL ?? '',
  defaultLanguage: import.meta.env.VITE_DEFAULT_LANGUAGE || 'en',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
  isProduction: import.meta.env.PROD,
}

export default env
