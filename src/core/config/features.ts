// Public build-time settings only. Never place credentials or secrets here.

/** Origin of the backend. Empty means "same origin" (the dev server proxies it). */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')

/** Voice needs speech models on the server; set to "false" where they are missing. */
export const VOICE_ENABLED = import.meta.env.VITE_VOICE_ENABLED !== 'false'

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''
