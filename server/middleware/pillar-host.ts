/**
 * pillar.cloudofworship.com is the Pillar landing page on its own address.
 *
 * Only the bare root needs handling: it has no page of its own on this host,
 * so send it to /pillar. Everything else (assets, /pillar itself) is served as
 * normal. Temporary (302) so the root can later serve the page directly.
 */
export default defineEventHandler((event) => {
  const host = getRequestHost(event, { xForwardedHost: true })
  if (host !== 'pillar.cloudofworship.com') return
  if (getRequestURL(event).pathname !== '/') return

  return sendRedirect(event, '/pillar', 302)
})
