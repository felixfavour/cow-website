/**
 * Sends a PostHog event from the marketing site.
 *
 * PostHog starts late and never on localhost (see useCookieConsent), so
 * anything sent before then is dropped rather than queued.
 */
export const useSiteCapture = () => {
  const started = useState<boolean>("cookie-notice-analytics", () => false)

  return (event: string, properties: Record<string, string | number | boolean> = {}) => {
    if (import.meta.server || !started.value) return
    import("posthog-js")
      .then(({ default: posthog }) => {
        if (posthog.__loaded) posthog.capture(event, properties)
      })
      .catch(() => {})
  }
}
