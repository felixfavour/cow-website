/**
 * Sends a PostHog event from the marketing site.
 *
 * PostHog starts late and never on localhost (see useCookieConsent), so
 * anything sent before then is dropped rather than queued.
 */
export const useSiteCapture = () => {
  const started = useState<boolean>("cookie-notice-analytics", () => false)

  /** `tries` keeps an event sent as the page opens, asking again until PostHog is up. */
  const send = (event: string, properties: Record<string, string | number | boolean> = {}, tries = 0) => {
    if (import.meta.server || !started.value) return
    const again = () => tries > 0 && setTimeout(() => send(event, properties, tries - 1), 2000)
    // PostHog loads late on purpose. Don't be the one to pull it in early.
    if (tries > 0 && document.readyState !== "complete") return void again()
    import("posthog-js")
      .then(({ default: posthog }) => {
        if (posthog.__loaded) posthog.capture(event, properties)
        else again()
      })
      .catch(() => {})
  }
  return send
}
